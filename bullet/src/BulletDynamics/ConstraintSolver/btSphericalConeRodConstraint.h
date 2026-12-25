/*
 * btSphericalConeRodConstraint —— 吊运“球面圆锥 + 定长长杆”约束。
 *
 * 模型（见 PhantasyIsland docs/lift-hook/22、23）：
 *  - 两个球铰分别位于两刚体的局部点 pivotInA / pivotInB（世界点 pA = tA * pivotInA，pB = tB * pivotInB）。
 *  - 两球心之间是一根无质量定长刚性杆：约束 |pB - pA| == length（双边等式，1 行）。
 *  - 每侧可选一个硬圆锥角限位：该侧球心指向另一侧球心的方向与该侧刚体局部轴 axis 的夹角 <= halfAngle。
 *    A 侧用 uA = (pB - pA)/d；B 侧用 uB = (pA - pB)/d = -uA。半角 (0, pi]；>= pi（退化为球）时关闭该侧限位。
 *    角限位是单边不等式（越界才产生冲量，锥内无力矩），无扭转/自旋限位。
 *  - 距离行是双边行；角度行是单边行（lowerLimit=0, upperLimit=+INF；锥内时 Jacobian/RHS 置 0）。
 *    行布局：行 0 = 距离等式；若 A 锥启用则下一行为 A 锥；若 B 锥启用则下一行为 B 锥。
 *  - 与 btTypedConstraint::setOneWayMode 配合：类型 SPHERICAL_CONE_ROD_CONSTRAINT_TYPE 已加入白名单，
 *    求解器对所有约束行通用处理 m_oneWayMode（aToB=1 屏蔽 A 端惯量/反力）。
 *  - 注意：getInfo2 的符号按 btPoint2PointConstraint / btConeTwistConstraint 的约定推导：
 *    行 0 取 J·v = u·(vA_point - vB_point) = -d(d)/dt，RHS = fps*erp*(d - length)；
 *    角度行取 J·v = -d(theta)/dt，RHS = fps*erp*(theta - halfAngle)（theta 越界时为正，推动 theta 减小）。
 */
#ifndef BT_SPHERICAL_CONE_ROD_CONSTRAINT_H
#define BT_SPHERICAL_CONE_ROD_CONSTRAINT_H

#include "btTypedConstraint.h"

ATTRIBUTE_ALIGNED16(class) btSphericalConeRodConstraint : public btTypedConstraint
{
protected:
	btVector3 m_pivotInA;
	btVector3 m_pivotInB;
	btScalar m_length;

	bool m_coneAEnabled;
	bool m_coneBEnabled;
	// 球面圆锥三开关拆分：m_coneAEnabled/m_coneBEnabled 仅表示该侧圆锥几何有效（轴合法且 halfAngle < pi）；
	// m_hardLimitAEnabled/BEnabled 控制是否写入单边硬限位行；m_softCenteringAEnabled/BEnabled 控制该侧是否写入软归中行。
	// 抓取触发仍按几何判断，不受硬限位开关影响。
	bool m_hardLimitAEnabled;
	bool m_hardLimitBEnabled;
	bool m_softCenteringAEnabled;
	bool m_softCenteringBEnabled;
	btVector3 m_axisA;      // 归一化本地轴（body A 坐标系）
	btVector3 m_axisB;      // 归一化本地轴（body B 坐标系）
	btScalar m_halfAngleA;  // 弧度，(0, pi]
	btScalar m_halfAngleB;

	// 可调数值参数：ERP 因子乘在 info->erp 上；CFM 只有在 >0 时写入 info->cfm（其余保持求解器默认）。
	btScalar m_lengthErpFactor;
	btScalar m_lengthCfm;
	btScalar m_coneErpFactor;
	btScalar m_coneCfm;
	// 摆动阻尼（1/s）与归中刚度（1/s^2，每个启用的球面圆锥侧各贡献一份）。
	btScalar m_swingDamping;
	btScalar m_swingCentering;

	// 最近一次 getInfo2 计算的姿态角/距离，仅供调试与测试读取（mutable，不参与求解）。
	mutable btScalar m_lastAngleA;
	mutable btScalar m_lastAngleB;
	mutable btScalar m_lastDistance;

	void fillConeRow(btConstraintInfo2* info, int row, bool sideIsA, btScalar& outAngle) const;
	// 写入 3 行软阻尼：2 行球心线切向相对速度阻尼（锥内有效）+ 1 行绕杆轴相对自旋阻尼（全局有效）。
	void fillSwingRows(btConstraintInfo2* info, int firstRow, const btTransform& tA, const btTransform& tB,
					   const btVector3& rA, const btVector3& rB, const btVector3& u, btScalar d) const;
	// 写入某侧球面圆锥的软归中行（J·v = +d(theta)/dt；隐式弹簧-阻尼，目标角度 0）。
	// 同时作用于球心线方向与刚体姿态相对圆锥轴的偏转，避免双边只拉线方向导致吊物绕圈/打转。
	void fillSoftConeRow(btConstraintInfo2* info, int row, bool sideIsA, const btTransform& tA, const btTransform& tB,
						 const btVector3& rA, const btVector3& rB, const btVector3& u, btScalar d) const;

public:
	BT_DECLARE_ALIGNED_ALLOCATOR();

	btSphericalConeRodConstraint(btRigidBody& rbA, btRigidBody& rbB,
								 const btVector3& pivotInA, const btVector3& pivotInB,
								 btScalar length);

	virtual ~btSphericalConeRodConstraint()
	{
	}

	// 设置/读取某侧圆锥限位。enabled=false 关闭；halfAngle >= pi（或非有限）时视为退化为球并关闭该侧限位；
	// axisLocal 会在归一化前校验长度，非法时使用默认值 (0,-1,0)（或保留旧轴）并关闭该侧限位。
	void setConeLimitA(bool enabled, const btVector3& axisLocal, btScalar halfAngle);
	void setConeLimitB(bool enabled, const btVector3& axisLocal, btScalar halfAngle);
	bool getConeLimitAEnabled() const { return m_coneAEnabled; }
	bool getConeLimitBEnabled() const { return m_coneBEnabled; }
	// 运行时三开关（默认：setConeLimitA/B 传入 enabled=true 时全开；几何无效时强制关闭）
	void setConeHardLimitEnabledA(bool enabled) { m_hardLimitAEnabled = enabled && m_coneAEnabled; }
	void setConeHardLimitEnabledB(bool enabled) { m_hardLimitBEnabled = enabled && m_coneBEnabled; }
	bool getConeHardLimitEnabledA() const { return m_hardLimitAEnabled; }
	bool getConeHardLimitEnabledB() const { return m_hardLimitBEnabled; }
	void setConeSoftCenteringEnabledA(bool enabled) { m_softCenteringAEnabled = enabled && m_coneAEnabled; }
	void setConeSoftCenteringEnabledB(bool enabled) { m_softCenteringBEnabled = enabled && m_coneBEnabled; }
	bool getConeSoftCenteringEnabledA() const { return m_softCenteringAEnabled; }
	bool getConeSoftCenteringEnabledB() const { return m_softCenteringBEnabled; }
	const btVector3& getConeAxisA() const { return m_axisA; }
	const btVector3& getConeAxisB() const { return m_axisB; }
	btScalar getConeHalfAngleA() const { return m_halfAngleA; }
	btScalar getConeHalfAngleB() const { return m_halfAngleB; }

	btScalar getLength() const { return m_length; }
	void setLength(btScalar length) { m_length = length; }
	const btVector3& getPivotInA() const { return m_pivotInA; }
	const btVector3& getPivotInB() const { return m_pivotInB; }
	void setPivotInA(const btVector3& p) { m_pivotInA = p; }
	void setPivotInB(const btVector3& p) { m_pivotInB = p; }

	void setLengthErpFactor(btScalar factor) { m_lengthErpFactor = factor; }
	btScalar getLengthErpFactor() const { return m_lengthErpFactor; }
	void setLengthCfm(btScalar cfm) { m_lengthCfm = cfm; }
	btScalar getLengthCfm() const { return m_lengthCfm; }
	void setConeErpFactor(btScalar factor) { m_coneErpFactor = factor; }
	btScalar getConeErpFactor() const { return m_coneErpFactor; }
	void setConeCfm(btScalar cfm) { m_coneCfm = cfm; }
	btScalar getConeCfm() const { return m_coneCfm; }

	// 默认值：摆动阻尼 16.0 (1/s)、每侧归中刚度 64.0 (1/s^2)；传 <=0 关闭对应项。
	void setSwingDamping(btScalar damping);
	btScalar getSwingDamping() const { return m_swingDamping; }
	void setSwingCentering(btScalar centering);
	btScalar getSwingCentering() const { return m_swingCentering; }

	btScalar getCurrentAngleA() const { return m_lastAngleA; }
	btScalar getCurrentAngleB() const { return m_lastAngleB; }
	btScalar getCurrentDistance() const { return m_lastDistance; }

	virtual void getInfo1(btConstraintInfo1* info);
	virtual void getInfo2(btConstraintInfo2* info);

	// btTypedConstraint 纯虚接口：支持通过 btTypedConstraint::setParam/getParam 调整
	// ERP/CFM 因子。axis 约定：-1=全部；0=距离行；1=A 侧圆锥；2=B 侧圆锥。
	virtual void setParam(int num, btScalar value, int axis = -1);
	virtual btScalar getParam(int num, int axis = -1) const;

	// DNA 序列化：完整保存 pivot/长度/圆锥轴与半角/三开关/数值参数；m_lastAngle*/m_lastDistance 为调试派生值不保存。
	virtual int calculateSerializeBufferSize() const;
	virtual const char* serialize(void* dataBuffer, btSerializer* serializer) const;
};

///do not change those serialization structures, it requires an updated sBulletDNAstr/sBulletDNAstr64
struct btSphericalConeRodConstraintFloatData
{
	btTypedConstraintFloatData m_typeConstraintData;
	btVector3FloatData m_pivotInA;
	btVector3FloatData m_pivotInB;
	btVector3FloatData m_axisA;
	btVector3FloatData m_axisB;
	float m_length;
	float m_halfAngleA;
	float m_halfAngleB;
	float m_lengthErpFactor;
	float m_lengthCfm;
	float m_coneErpFactor;
	float m_coneCfm;
	float m_swingDamping;
	float m_swingCentering;
	int m_coneAEnabled;
	int m_coneBEnabled;
	int m_hardLimitAEnabled;
	int m_hardLimitBEnabled;
	int m_softCenteringAEnabled;
	int m_softCenteringBEnabled;
	char padding[4];
};

///do not change those serialization structures, it requires an updated sBulletDNAstr/sBulletDNAstr64
struct btSphericalConeRodConstraintDoubleData
{
	btTypedConstraintDoubleData m_typeConstraintData;
	btVector3DoubleData m_pivotInA;
	btVector3DoubleData m_pivotInB;
	btVector3DoubleData m_axisA;
	btVector3DoubleData m_axisB;
	double m_length;
	double m_halfAngleA;
	double m_halfAngleB;
	double m_lengthErpFactor;
	double m_lengthCfm;
	double m_coneErpFactor;
	double m_coneCfm;
	double m_swingDamping;
	double m_swingCentering;
	int m_coneAEnabled;
	int m_coneBEnabled;
	int m_hardLimitAEnabled;
	int m_hardLimitBEnabled;
	int m_softCenteringAEnabled;
	int m_softCenteringBEnabled;
};

#ifdef BT_USE_DOUBLE_PRECISION
#define btSphericalConeRodConstraintData btSphericalConeRodConstraintDoubleData
#define btSphericalConeRodConstraintDataName "btSphericalConeRodConstraintDoubleData"
#else
#define btSphericalConeRodConstraintData btSphericalConeRodConstraintFloatData
#define btSphericalConeRodConstraintDataName "btSphericalConeRodConstraintFloatData"
#endif


#endif // BT_SPHERICAL_CONE_ROD_CONSTRAINT_H
