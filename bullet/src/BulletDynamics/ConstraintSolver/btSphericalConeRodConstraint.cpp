/*
 * btSphericalConeRodConstraint 实现。符号约定与公式推导见 PhantasyIsland docs/lift-hook/23
 * 以及头文件注释；若探针发现整体符号与求解器不一致，必须同步调整 J 与单边上下限。
 */
#include "btSphericalConeRodConstraint.h"
#include "BulletDynamics/Dynamics/btRigidBody.h"
#include <new>

static inline void setRowVec3(btScalar* base, int row, int rowskip, const btVector3& v)
{
	btScalar* dst = base + row * rowskip;
	dst[0] = v.x();
	dst[1] = v.y();
	dst[2] = v.z();
}

btSphericalConeRodConstraint::btSphericalConeRodConstraint(btRigidBody& rbA, btRigidBody& rbB,
														   const btVector3& pivotInA, const btVector3& pivotInB,
														   btScalar length)
	: btTypedConstraint(SPHERICAL_CONE_ROD_CONSTRAINT_TYPE, rbA, rbB),
	  m_pivotInA(pivotInA),
	  m_pivotInB(pivotInB),
	  m_length(length),
	  m_coneAEnabled(false),
	  m_coneBEnabled(false),
	  m_axisA(btScalar(0), btScalar(-1), btScalar(0)),
	  m_axisB(btScalar(0), btScalar(-1), btScalar(0)),
	  m_halfAngleA(SIMD_PI),
	  m_halfAngleB(SIMD_PI),
	  m_lengthErpFactor(btScalar(1)),
	  m_lengthCfm(btScalar(0)),
	  m_coneErpFactor(btScalar(1)),
	  m_coneCfm(btScalar(0)),
	  m_lastAngleA(btScalar(0)),
	  m_lastAngleB(btScalar(0)),
	  m_lastDistance(btScalar(0))
{
}

static bool normalizeConeAxisAndAngle(const btVector3& axisLocal, btScalar halfAngle,
									  btVector3& outAxis, btScalar& outHalfAngle)
{
	const btScalar len2 = axisLocal.length2();
	if (!(len2 > btScalar(1e-12)))
	{
		outAxis = btVector3(btScalar(0), btScalar(-1), btScalar(0));
		outHalfAngle = SIMD_PI;
		return false;
	}
	outAxis = axisLocal / btSqrt(len2);
	// 非有限/非正/超过 pi 的半角：退化为球（关闭该侧限位）。NaN 比较恒为 false，因此显式判断范围取反。
	const bool validAngle = (halfAngle > btScalar(0)) && (halfAngle <= SIMD_PI);
	if (!validAngle)
	{
		outHalfAngle = SIMD_PI;
		return false;
	}
	outHalfAngle = halfAngle;
	return halfAngle < SIMD_PI - btScalar(1e-5);
}

void btSphericalConeRodConstraint::setConeLimitA(bool enabled, const btVector3& axisLocal, btScalar halfAngle)
{
	btScalar h = halfAngle;
	m_coneAEnabled = enabled && normalizeConeAxisAndAngle(axisLocal, h, m_axisA, m_halfAngleA);
	// 保持可读的半角/轴：若禁用也存储归一化值（非法时用安全默认）。
	if (!m_coneAEnabled && (!(h > btScalar(0)) || !(h <= SIMD_PI)))
	{
		m_halfAngleA = SIMD_PI;
	}
}

void btSphericalConeRodConstraint::setConeLimitB(bool enabled, const btVector3& axisLocal, btScalar halfAngle)
{
	btScalar h = halfAngle;
	m_coneBEnabled = enabled && normalizeConeAxisAndAngle(axisLocal, h, m_axisB, m_halfAngleB);
	if (!m_coneBEnabled && (!(h > btScalar(0)) || !(h <= SIMD_PI)))
	{
		m_halfAngleB = SIMD_PI;
	}
}

void btSphericalConeRodConstraint::getInfo1(btConstraintInfo1* info)
{
	// 距离行（双边）恒存在；每侧启用的圆锥限位各占 1 个单边行（锥内时行仍保留但写成非激活状态，避免帧间行数跳变）。
	info->m_numConstraintRows = 1 + (m_coneAEnabled ? 1 : 0) + (m_coneBEnabled ? 1 : 0);
	info->nub = 1;
}

void btSphericalConeRodConstraint::getInfo2(btConstraintInfo2* info)
{
	const int rowskip = info->rowskip;
	const btTransform tA = m_rbA.getCenterOfMassTransform();
	const btTransform tB = m_rbB.getCenterOfMassTransform();
	const btVector3 pA = tA * m_pivotInA;
	const btVector3 pB = tB * m_pivotInB;
	const btVector3 rA = tA.getBasis() * m_pivotInA;
	const btVector3 rB = tB.getBasis() * m_pivotInB;
	const btVector3 dvec = pB - pA;
	const btScalar d = dvec.length();
	m_lastDistance = d;

	btVector3 u(btScalar(0), btScalar(1), btScalar(0));
	if (d > SIMD_EPSILON)
	{
		u = dvec / d;
	}

	// ---- 行 0：定长刚性杆（双边等式 |pB - pA| = length）----
	// J·v = u·(vA_point - vB_point) = -d(d)/dt；RHS = fps*erp*(d - length)。
	setRowVec3(info->m_J1linearAxis, 0, rowskip, u);
	setRowVec3(info->m_J1angularAxis, 0, rowskip, rA.cross(u));
	setRowVec3(info->m_J2linearAxis, 0, rowskip, -u);
	setRowVec3(info->m_J2angularAxis, 0, rowskip, -(rB.cross(u)));
	info->m_constraintError[0] = info->fps * info->erp * m_lengthErpFactor * (d - m_length);
	if (m_lengthCfm > btScalar(0))
	{
		info->cfm[0] = m_lengthCfm;
	}
	info->m_lowerLimit[0] = -SIMD_INFINITY;
	info->m_upperLimit[0] = SIMD_INFINITY;

	int row = 1;
	if (m_coneAEnabled)
	{
		btScalar angle = btScalar(0);
		fillConeRow(info, row, true, angle);
		m_lastAngleA = angle;
		++row;
	}
	else
	{
		m_lastAngleA = btScalar(0);
	}
	if (m_coneBEnabled)
	{
		btScalar angle = btScalar(0);
		fillConeRow(info, row, false, angle);
		m_lastAngleB = angle;
		++row;
	}
	else
	{
		m_lastAngleB = btScalar(0);
	}
}

void btSphericalConeRodConstraint::fillConeRow(btConstraintInfo2* info, int row, bool sideIsA, btScalar& outAngle) const
{
	const int rowskip = info->rowskip;
	// 先全部清零并设为单边行 [0, +INF)；只有越界时才写入 Jacobian/RHS。
	setRowVec3(info->m_J1linearAxis, row, rowskip, btVector3(0, 0, 0));
	setRowVec3(info->m_J1angularAxis, row, rowskip, btVector3(0, 0, 0));
	setRowVec3(info->m_J2linearAxis, row, rowskip, btVector3(0, 0, 0));
	setRowVec3(info->m_J2angularAxis, row, rowskip, btVector3(0, 0, 0));
	info->m_constraintError[row * rowskip] = btScalar(0);
	info->m_lowerLimit[row * rowskip] = btScalar(0);
	info->m_upperLimit[row * rowskip] = SIMD_INFINITY;
	if (m_coneCfm > btScalar(0))
	{
		info->cfm[row * rowskip] = m_coneCfm;
	}
	outAngle = btScalar(0);

	const btTransform tA = m_rbA.getCenterOfMassTransform();
	const btTransform tB = m_rbB.getCenterOfMassTransform();
	const btVector3 pA = tA * m_pivotInA;
	const btVector3 pB = tB * m_pivotInB;
	const btVector3 dvec = pB - pA;
	const btScalar d = dvec.length();
	if (!(d > SIMD_EPSILON))
	{
		return;
	}
	const btVector3 u = dvec / d;

	const btTransform& tS = sideIsA ? tA : tB;
	const btTransform& tO = sideIsA ? tB : tA;
	const btVector3& rS = sideIsA ? (tA.getBasis() * m_pivotInA) : (tB.getBasis() * m_pivotInB);
	const btVector3& rO = sideIsA ? (tB.getBasis() * m_pivotInB) : (tA.getBasis() * m_pivotInA);
	const btVector3& axisLocal = sideIsA ? m_axisA : m_axisB;
	const btScalar halfAngle = sideIsA ? m_halfAngleA : m_halfAngleB;
	// 本侧球心指向另一侧球心的方向：A 侧为 +u，B 侧为 -u。
	const btVector3 uS = sideIsA ? u : -u;
	const btVector3 aS_world = tS.getBasis() * axisLocal;
	const btScalar aLen2 = aS_world.length2();
	if (!(aLen2 > btScalar(1e-12)))
	{
		return;
	}
	const btVector3 aS = aS_world / btSqrt(aLen2);
	btScalar c = uS.dot(aS);
	if (c > btScalar(1)) c = btScalar(1);
	if (c < btScalar(-1)) c = btScalar(-1);
	const btScalar sinTheta = btSqrt(btMax(btScalar(0), btScalar(1) - c * c));
	const btScalar theta = btAtan2(sinTheta, c); // [0, pi]
	outAngle = theta;
	const btScalar e = theta - halfAngle;
	if (!(e > btScalar(0)))
	{
		// 锥内：保持非激活行（零 Jacobian、零 RHS、单边 [0,+INF) => 冲量恒为 0）。
		return;
	}

	// 越界：J·v = -d(theta)/dt = (1/sinθ) * d(cosθ)/dt 的相反数形式（详见文档 23 §3.3）：
	//  g = aS - c*uS，w = g/d；
	//  J_Slin = -w/sinθ；J_Sang = ((aS × uS) - rS × w)/sinθ；J_Olin = +w/sinθ；J_Oang = (rO × w)/sinθ。
	btVector3 g = aS - c * uS;
	btScalar sinEff = sinTheta;
	if (sinTheta < btScalar(1e-4))
	{
		// 接近反平行（theta≈pi）：梯度退化（g≈0）。取与 uS 垂直的任意方向作为下降方向，避免除零/NaN。
		// 正常抓取（theta <= halfAngle <= pi，且角行仅在 e>0 时激活）不会从反平行开始；该分支只是数值保护。
		btVector3 ref = (btFabs(aS.x()) < btScalar(0.9)) ? btVector3(1, 0, 0) : btVector3(0, 0, 1);
		btVector3 perp = uS.cross(ref);
		if (!(perp.length2() > btScalar(1e-12)))
		{
			ref = btVector3(0, 1, 0);
			perp = uS.cross(ref);
		}
		const btScalar pLen = perp.length();
		if (!(pLen > SIMD_EPSILON))
		{
			return;
		}
		g = perp / pLen;
		sinEff = btScalar(1);
	}
	const btVector3 w = g / d;
	const btScalar invSin = btScalar(1) / sinEff;
	const btVector3 wOverSin = w * invSin;
	const btVector3 JSlin = -wOverSin;
	const btVector3 JSang = ((aS.cross(uS)) - rS.cross(w)) * invSin;
	const btVector3 JOlin = wOverSin;
	const btVector3 JOang = (rO.cross(w)) * invSin;

	if (sideIsA)
	{
		setRowVec3(info->m_J1linearAxis, row, rowskip, JSlin);
		setRowVec3(info->m_J1angularAxis, row, rowskip, JSang);
		setRowVec3(info->m_J2linearAxis, row, rowskip, JOlin);
		setRowVec3(info->m_J2angularAxis, row, rowskip, JOang);
	}
	else
	{
		setRowVec3(info->m_J1linearAxis, row, rowskip, JOlin);
		setRowVec3(info->m_J1angularAxis, row, rowskip, JOang);
		setRowVec3(info->m_J2linearAxis, row, rowskip, JSlin);
		setRowVec3(info->m_J2angularAxis, row, rowskip, JSang);
	}
	info->m_constraintError[row * rowskip] = info->fps * info->erp * m_coneErpFactor * e;
}

void btSphericalConeRodConstraint::setParam(int num, btScalar value, int axis)
{
	const bool affectLength = (axis == -1 || axis == 0);
	const bool affectCone = (axis == -1 || axis == 1 || axis == 2);
	switch (num)
	{
		case BT_CONSTRAINT_ERP:
		case BT_CONSTRAINT_STOP_ERP:
			if (affectLength) m_lengthErpFactor = value;
			if (affectCone) m_coneErpFactor = value;
			break;
		case BT_CONSTRAINT_CFM:
		case BT_CONSTRAINT_STOP_CFM:
			if (affectLength) m_lengthCfm = value;
			if (affectCone) m_coneCfm = value;
			break;
		default:
			break;
	}
}

btScalar btSphericalConeRodConstraint::getParam(int num, int axis) const
{
	const bool affectLength = (axis == -1 || axis == 0);
	const bool affectCone = (axis == -1 || axis == 1 || axis == 2);
	switch (num)
	{
		case BT_CONSTRAINT_ERP:
		case BT_CONSTRAINT_STOP_ERP:
			if (affectLength) return m_lengthErpFactor;
			if (affectCone) return m_coneErpFactor;
			break;
		case BT_CONSTRAINT_CFM:
		case BT_CONSTRAINT_STOP_CFM:
			if (affectLength) return m_lengthCfm;
			if (affectCone) return m_coneCfm;
			break;
		default:
			break;
	}
	return SIMD_INFINITY;
}
