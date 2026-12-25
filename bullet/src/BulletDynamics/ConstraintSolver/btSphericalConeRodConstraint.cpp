/*
 * btSphericalConeRodConstraint 实现。符号约定与公式推导见 PhantasyIsland docs/lift-hook/23
 * 以及头文件注释；若探针发现整体符号与求解器不一致，必须同步调整 J 与单边上下限。
 */
#include "btSphericalConeRodConstraint.h"
#include "BulletDynamics/Dynamics/btRigidBody.h"
#include <new>
#include <string.h>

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
	  m_hardLimitAEnabled(false),
	  m_hardLimitBEnabled(false),
	  m_softCenteringAEnabled(false),
	  m_softCenteringBEnabled(false),
	  m_axisA(btScalar(0), btScalar(-1), btScalar(0)),
	  m_axisB(btScalar(0), btScalar(-1), btScalar(0)),
	  m_halfAngleA(SIMD_PI),
	  m_halfAngleB(SIMD_PI),
	  m_lengthErpFactor(btScalar(1)),
	  m_lengthCfm(btScalar(0)),
	  m_coneErpFactor(btScalar(1)),
	  m_coneCfm(btScalar(0)),
	  m_swingDamping(btScalar(16.0)),
	  m_swingCentering(btScalar(64.0)),
	  m_lastAngleA(btScalar(0)),
	  m_lastAngleB(btScalar(0)),
	  m_lastDistance(btScalar(0))
{
}

void btSphericalConeRodConstraint::setSwingDamping(btScalar damping)
{
	// 仅接受有限正数；NaN/Inf 归零关闭，避免写入约束后把 RHS 污染成 NaN/Inf。
	m_swingDamping = (damping > btScalar(0) && damping < btScalar(1e30)) ? damping : btScalar(0);
}

void btSphericalConeRodConstraint::setSwingCentering(btScalar centering)
{
	m_swingCentering = (centering > btScalar(0) && centering < btScalar(1e30)) ? centering : btScalar(0);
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
	// 几何有效性独立保存：即使硬限位关闭，只要圆锥几何有效（轴合法且 halfAngle < pi），
	// 软归中/抓取触发仍可按该几何工作。旧调用传 enabled=false 时硬限位与软归中默认关闭。
	const bool geomValid = normalizeConeAxisAndAngle(axisLocal, h, m_axisA, m_halfAngleA);
	m_coneAEnabled = geomValid;
	m_hardLimitAEnabled = enabled && geomValid;
	m_softCenteringAEnabled = enabled && geomValid;
	// 保持可读的半角/轴：若禁用也存储归一化值（非法时用安全默认）。
	if (!geomValid)
	{
		m_halfAngleA = SIMD_PI;
	}
}

void btSphericalConeRodConstraint::setConeLimitB(bool enabled, const btVector3& axisLocal, btScalar halfAngle)
{
	btScalar h = halfAngle;
	const bool geomValid = normalizeConeAxisAndAngle(axisLocal, h, m_axisB, m_halfAngleB);
	m_coneBEnabled = geomValid;
	m_hardLimitBEnabled = enabled && geomValid;
	m_softCenteringBEnabled = enabled && geomValid;
	if (!geomValid)
	{
		m_halfAngleB = SIMD_PI;
	}
}

void btSphericalConeRodConstraint::getInfo1(btConstraintInfo1* info)
{
	// 距离行（双边）恒存在；每侧启用的圆锥硬限位各占 1 个单边行（行保留，锥内写成非激活状态避免帧间行数跳变）。
	// 摆动控制：damping>0 时追加 3 行双边软阻尼（2 行球心线切向阻尼 + 1 行绕杆轴扭转阻尼）；
	// centering>0 时每个启用的圆锥侧追加 1 行双边软归中（按该侧圆锥角 theta 做隐式弹簧-阻尼，目标 theta=0）。
	int swingRows = 0;
	if (m_swingDamping > btScalar(0))
	{
		swingRows += 3;
	}
	if (m_swingCentering > btScalar(0))
	{
		if (m_coneAEnabled && m_softCenteringAEnabled) swingRows += 1;
		if (m_coneBEnabled && m_softCenteringBEnabled) swingRows += 1;
	}
	const int bilateralRows = 1 + swingRows;
	const bool hardA = m_coneAEnabled && m_hardLimitAEnabled;
	const bool hardB = m_coneBEnabled && m_hardLimitBEnabled;
	info->m_numConstraintRows = bilateralRows + (hardA ? 1 : 0) + (hardB ? 1 : 0);
	info->nub = bilateralRows;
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
	if (m_coneAEnabled && m_hardLimitAEnabled)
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
	if (m_coneBEnabled && m_hardLimitBEnabled)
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

	if (m_swingDamping > btScalar(0))
	{
		fillSwingRows(info, row, tA, tB, rA, rB, u, d);
		row += 3;
	}
	if (m_swingCentering > btScalar(0))
	{
		if (m_coneAEnabled && m_softCenteringAEnabled)
		{
			fillSoftConeRow(info, row, true, tA, tB, rA, rB, u, d);
			++row;
		}
		if (m_coneBEnabled && m_softCenteringBEnabled)
		{
			fillSoftConeRow(info, row, false, tA, tB, rA, rB, u, d);
			++row;
		}
	}
}

void btSphericalConeRodConstraint::fillSwingRows(btConstraintInfo2* info, int firstRow, const btTransform& tA, const btTransform& tB,
												 const btVector3& rA, const btVector3& rB, const btVector3& u, btScalar d) const
{
	const int rowskip = info->rowskip;
	// 共 3 行：firstRow+0/1 = 切向阻尼（与 u 正交的 t1/t2），firstRow+2 = 绕杆轴自旋阻尼。
	for (int k = 0; k < 3; ++k)
	{
		const int row = firstRow + k;
		setRowVec3(info->m_J1linearAxis, row, rowskip, btVector3(0, 0, 0));
		setRowVec3(info->m_J1angularAxis, row, rowskip, btVector3(0, 0, 0));
		setRowVec3(info->m_J2linearAxis, row, rowskip, btVector3(0, 0, 0));
		setRowVec3(info->m_J2angularAxis, row, rowskip, btVector3(0, 0, 0));
		info->m_constraintError[row * rowskip] = btScalar(0);
		info->m_lowerLimit[row * rowskip] = -SIMD_INFINITY;
		info->m_upperLimit[row * rowskip] = SIMD_INFINITY;
	}
	if (!(d > SIMD_EPSILON))
	{
		return;
	}

	const btScalar extDt = (info->fps > btScalar(1e-6)) ? (btScalar(1) / info->fps) : btScalar(1.0 / 60.0);
	const btScalar dampDenom = btScalar(1) + m_swingDamping * extDt;

	// 速度口径必须与求解器 finalize 一致：含外力/外力矩冲量（split impulse 下重力尚未写回刚体线速度）。
	const btVector3 extLinA = m_rbA.getTotalForce() * m_rbA.getInvMass() * extDt;
	const btVector3 extAngA = m_rbA.getTotalTorque() * m_rbA.getInvInertiaTensorWorld() * extDt;
	const btVector3 extLinB = m_rbB.getTotalForce() * m_rbB.getInvMass() * extDt;
	const btVector3 extAngB = m_rbB.getTotalTorque() * m_rbB.getInvInertiaTensorWorld() * extDt;
	const btVector3 linA = m_rbA.getLinearVelocity() + extLinA;
	const btVector3 angA = m_rbA.getAngularVelocity() + extAngA;
	const btVector3 linB = m_rbB.getLinearVelocity() + extLinB;
	const btVector3 angB = m_rbB.getAngularVelocity() + extAngB;

	// ---- 绕杆轴自旋阻尼（扭转阻尼）行 ----
	// J·v = (wB - wA)·u；目标新相对自旋 = 旧值 / (1 + c_d*dt)（隐式，任意 c_d>=0 稳定）。
	// 球铰本身不传扭矩，纯自旋分量不改变球心线方向，因此不在此行会只靠 Bullet 角阻尼(0.3)衰减很慢，
	// 表现为吊物/挂点圆锥轴一直打转。oneWay=aToB 时求解器只把冲量施加到吊物端，不反推飞机。
	{
		const int row = firstRow + 2;
		const btScalar wrelU = (angB - angA).dot(u);
		setRowVec3(info->m_J1angularAxis, row, rowskip, -u);
		setRowVec3(info->m_J2angularAxis, row, rowskip, u);
		info->m_constraintError[row * rowskip] = wrelU / dampDenom;
	}

	// 切向阻尼只在所有启用球面圆锥内部施加：越界时双边行会与单边硬限位行争夺同一切向自由度并抵消修正冲量。
	{
		if (m_coneAEnabled && m_hardLimitAEnabled)
		{
			const btVector3 axisAWorld = tA.getBasis() * m_axisA;
			btScalar cA = u.dot(axisAWorld);
			if (cA > btScalar(1)) cA = btScalar(1);
			if (cA < btScalar(-1)) cA = btScalar(-1);
			if (btAcos(cA) > m_halfAngleA + btScalar(1e-6))
			{
				return;
			}
		}
		if (m_coneBEnabled && m_hardLimitBEnabled)
		{
			const btVector3 axisBWorld = tB.getBasis() * m_axisB;
			btScalar cB = (-u).dot(axisBWorld);
			if (cB > btScalar(1)) cB = btScalar(1);
			if (cB < btScalar(-1)) cB = btScalar(-1);
			if (btAcos(cB) > m_halfAngleB + btScalar(1e-6))
			{
				return;
			}
		}
	}

	// 与球心连线 u 正交的切向正交基 t1/t2。
	btVector3 ref = (btFabs(u.x()) < btScalar(0.9)) ? btVector3(1, 0, 0) : btVector3(0, 1, 0);
	btVector3 t1 = ref - u * ref.dot(u);
	btScalar t1Len = t1.length();
	if (!(t1Len > SIMD_EPSILON))
	{
		return;
	}
	t1 /= t1Len;
	btVector3 t2 = u.cross(t1);
	btScalar t2Len = t2.length();
	if (!(t2Len > SIMD_EPSILON))
	{
		return;
	}
	t2 /= t2Len;

	const btVector3 velA = linA + angA.cross(rA);
	const btVector3 velB = linB + angB.cross(rB);
	const btVector3 vrel = velB - velA;
	const btVector3 vt = vrel - u * vrel.dot(u);

	for (int k = 0; k < 2; ++k)
	{
		const btVector3& t = (k == 0) ? t1 : t2;
		const int row = firstRow + k;
		// J·v = t·(vA_point - vB_point) = -t·vrel = -vt·t；目标 J·v_new = -vt_new·t，vt_new = vt / dampDenom。
		setRowVec3(info->m_J1linearAxis, row, rowskip, t);
		setRowVec3(info->m_J1angularAxis, row, rowskip, rA.cross(t));
		setRowVec3(info->m_J2linearAxis, row, rowskip, -t);
		setRowVec3(info->m_J2angularAxis, row, rowskip, -(rB.cross(t)));
		info->m_constraintError[row * rowskip] = -vt.dot(t) / dampDenom;
	}
}

void btSphericalConeRodConstraint::fillSoftConeRow(btConstraintInfo2* info, int row, bool sideIsA, const btTransform& tA, const btTransform& tB,
												 const btVector3& rA, const btVector3& rB, const btVector3& u, btScalar d) const
{
	const int rowskip = info->rowskip;
	// 先清零并设为双边行；只有角度不是极小（sinθ > 1e-4）时才写入 Jacobian/RHS。
	setRowVec3(info->m_J1linearAxis, row, rowskip, btVector3(0, 0, 0));
	setRowVec3(info->m_J1angularAxis, row, rowskip, btVector3(0, 0, 0));
	setRowVec3(info->m_J2linearAxis, row, rowskip, btVector3(0, 0, 0));
	setRowVec3(info->m_J2angularAxis, row, rowskip, btVector3(0, 0, 0));
	info->m_constraintError[row * rowskip] = btScalar(0);
	info->m_lowerLimit[row * rowskip] = -SIMD_INFINITY;
	info->m_upperLimit[row * rowskip] = SIMD_INFINITY;
	if (!(d > SIMD_EPSILON))
	{
		return;
	}

	const btScalar extDt = (info->fps > btScalar(1e-6)) ? (btScalar(1) / info->fps) : btScalar(1.0 / 60.0);
	const btVector3 extLinA = m_rbA.getTotalForce() * m_rbA.getInvMass() * extDt;
	const btVector3 extAngA = m_rbA.getTotalTorque() * m_rbA.getInvInertiaTensorWorld() * extDt;
	const btVector3 extLinB = m_rbB.getTotalForce() * m_rbB.getInvMass() * extDt;
	const btVector3 extAngB = m_rbB.getTotalTorque() * m_rbB.getInvInertiaTensorWorld() * extDt;
	const btVector3 linA = m_rbA.getLinearVelocity() + extLinA;
	const btVector3 angA = m_rbA.getAngularVelocity() + extAngA;
	const btVector3 linB = m_rbB.getLinearVelocity() + extLinB;
	const btVector3 angB = m_rbB.getAngularVelocity() + extAngB;

	const btTransform& tS = sideIsA ? tA : tB;
	const btVector3& rS = sideIsA ? rA : rB;
	const btVector3& rO = sideIsA ? rB : rA;
	const btVector3& axisLocal = sideIsA ? m_axisA : m_axisB;
	const btVector3 uS = sideIsA ? u : -u;
	const btVector3 aSRaw = tS.getBasis() * axisLocal;
	const btScalar aLen2 = aSRaw.length2();
	if (!(aLen2 > btScalar(1e-12)))
	{
		return;
	}
	const btVector3 aS = aSRaw / btSqrt(aLen2);
	btScalar c = uS.dot(aS);
	if (c > btScalar(1)) c = btScalar(1);
	if (c < btScalar(-1)) c = btScalar(-1);
	const btScalar sinTheta = btSqrt(btMax(btScalar(0), btScalar(1) - c * c));
	if (!(sinTheta > btScalar(1e-4)))
	{
		// 轴与球心线几乎共线：角度本身≈0，梯度方向退化；本帧跳过，由切向阻尼与扭转阻尼继续耗散速度。
		return;
	}
	const btScalar theta = btAtan2(sinTheta, c);
	const btVector3 g = aS - uS * c; // |g| = sinTheta
	const btVector3 w = g / d;
	const btScalar invSin = btScalar(1) / sinTheta;

	// J·v = +d(theta)/dt 的梯度（与硬限位行 J_hard = -梯度 相反）：
	//   J_Slin = +w/sinθ；J_Sang = (rS×w - aS×uS)/sinθ；J_Olin = -w/sinθ；J_Oang = -(rO×w)/sinθ。
	// 其中 (aS×uS) 项让约束能直接对刚体（尤其吊物 B 侧）施加扭矩把它的圆锥轴转回球心线，
	// 而不是只靠拉球心线去追一个随刚体自转的打转轴。
	const btVector3 JSlin = w * invSin;
	const btVector3 JSang = (rS.cross(w) - aS.cross(uS)) * invSin;
	const btVector3 JOlin = -JSlin;
	const btVector3 JOang = -(rO.cross(w)) * invSin;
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

	// 当前角速度（含外力矩冲量）：每个启用圆锥侧各自做隐式弹簧-阻尼归中（目标 theta -> 0）。
	const btVector3 vS = sideIsA ? linA : linB;
	const btVector3 vO = sideIsA ? linB : linA;
	const btVector3 wS = sideIsA ? angA : angB;
	const btVector3 wO = sideIsA ? angB : angA;
	const btScalar thetaDot = JSlin.dot(vS) + JSang.dot(wS) + JOlin.dot(vO) + JOang.dot(wO);

	// 隐式离散：theta_dot_new = (theta_dot_old - k*dt*theta) / (1 + c*dt + k*dt^2)；
	// 每侧 k 限幅保证 dt^2 * k * activeCones <= 1，参数极大时也不发散。
	btScalar k = m_swingCentering;
	const int activeCones = ((m_coneAEnabled && m_softCenteringAEnabled) ? 1 : 0) + ((m_coneBEnabled && m_softCenteringBEnabled) ? 1 : 0);
	if (activeCones > 0 && k > btScalar(0))
	{
		const btScalar maxPerCone = btScalar(1) / (extDt * extDt * btScalar(activeCones));
		if (k > maxPerCone)
		{
			k = maxPerCone;
		}
	}
	const btScalar cDamp = m_swingDamping;
	const btScalar denom = btScalar(1) + cDamp * extDt + k * extDt * extDt;
	const btScalar target = (thetaDot - k * extDt * theta) / denom;
	info->m_constraintError[row * rowskip] = target;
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

int btSphericalConeRodConstraint::calculateSerializeBufferSize() const
{
	return sizeof(btSphericalConeRodConstraintData);
}

const char* btSphericalConeRodConstraint::serialize(void* dataBuffer, btSerializer* serializer) const
{
	btSphericalConeRodConstraintData* rodData = (btSphericalConeRodConstraintData*)dataBuffer;
	memset(rodData, 0, sizeof(btSphericalConeRodConstraintData));
	btTypedConstraint::serialize(&rodData->m_typeConstraintData, serializer);
#ifdef BT_USE_DOUBLE_PRECISION
	m_pivotInA.serializeDouble(rodData->m_pivotInA);
	m_pivotInB.serializeDouble(rodData->m_pivotInB);
	m_axisA.serializeDouble(rodData->m_axisA);
	m_axisB.serializeDouble(rodData->m_axisB);
#else
	m_pivotInA.serialize(rodData->m_pivotInA);
	m_pivotInB.serialize(rodData->m_pivotInB);
	m_axisA.serialize(rodData->m_axisA);
	m_axisB.serialize(rodData->m_axisB);
#endif
	rodData->m_length = m_length;
	rodData->m_halfAngleA = m_halfAngleA;
	rodData->m_halfAngleB = m_halfAngleB;
	rodData->m_lengthErpFactor = m_lengthErpFactor;
	rodData->m_lengthCfm = m_lengthCfm;
	rodData->m_coneErpFactor = m_coneErpFactor;
	rodData->m_coneCfm = m_coneCfm;
	rodData->m_swingDamping = m_swingDamping;
	rodData->m_swingCentering = m_swingCentering;
	rodData->m_coneAEnabled = m_coneAEnabled ? 1 : 0;
	rodData->m_coneBEnabled = m_coneBEnabled ? 1 : 0;
	rodData->m_hardLimitAEnabled = m_hardLimitAEnabled ? 1 : 0;
	rodData->m_hardLimitBEnabled = m_hardLimitBEnabled ? 1 : 0;
	rodData->m_softCenteringAEnabled = m_softCenteringAEnabled ? 1 : 0;
	rodData->m_softCenteringBEnabled = m_softCenteringBEnabled ? 1 : 0;
	return btSphericalConeRodConstraintDataName;
}