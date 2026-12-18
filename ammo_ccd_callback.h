#ifndef AMMO_CCD_CALLBACK_H
#define AMMO_CCD_CALLBACK_H

#include "btBulletDynamicsCommon.h"
#include "BulletCollision/BroadphaseCollision/btDispatcher.h"

// Convex sweep result callback that mirrors Bullet's internal CCD filtering
// (btClosestNotMeConvexResultCallback in btDiscreteDynamicsWorld.cpp) while
// being publicly exposed to JavaScript through Web IDL.
//
// Behavior:
//  - ignores the moving body itself;
//  - ignores objects that do not pass the callback's collision group/mask;
//  - ignores objects rejected by btDispatcher::needsResponse (this excludes
//    CF_NO_CONTACT_RESPONSE objects such as sensors and static/kinematic pairs);
//  - ignores hits whose normal points away from the sweep direction
//    (within m_allowedPenetration).
class btLiftClosestNotMeConvexResultCallback : public btCollisionWorld::ClosestConvexResultCallback
{
public:
	btLiftClosestNotMeConvexResultCallback(const btCollisionObject* me,
		const btVector3& fromA, const btVector3& toA,
		btDispatcher* dispatcher)
		: btCollisionWorld::ClosestConvexResultCallback(fromA, toA),
		  m_me(me),
		  m_allowedPenetration(btScalar(0)),
		  m_dispatcher(dispatcher)
	{
	}

	virtual bool needsCollision(btBroadphaseProxy* proxy0) const
	{
		if (proxy0 == 0)
			return false;
		const btCollisionObject* clientObj = static_cast<const btCollisionObject*>(proxy0->m_clientObject);
		if (clientObj == 0 || clientObj == m_me)
			return false;
		if (!btCollisionWorld::ClosestConvexResultCallback::needsCollision(proxy0))
			return false;
		return m_dispatcher->needsResponse(m_me, clientObj);
	}

	virtual btScalar addSingleResult(btCollisionWorld::LocalConvexResult& convexResult, bool normalInWorldSpace)
	{
		if (convexResult.m_hitCollisionObject == 0 || convexResult.m_hitCollisionObject == m_me)
			return btScalar(1);
		if (!convexResult.m_hitCollisionObject->hasContactResponse())
			return btScalar(1);

		btVector3 hitNormalWorld;
		if (normalInWorldSpace)
		{
			hitNormalWorld = convexResult.m_hitNormalLocal;
		}
		else
		{
			hitNormalWorld = convexResult.m_hitCollisionObject->getWorldTransform().getBasis() * convexResult.m_hitNormalLocal;
		}
		const btVector3 relativeVelocity = m_convexToWorld - m_convexFromWorld;
		if (hitNormalWorld.dot(relativeVelocity) >= -m_allowedPenetration)
			return btScalar(1);

		return btCollisionWorld::ClosestConvexResultCallback::addSingleResult(convexResult, normalInWorldSpace);
	}

	const btCollisionObject* m_me;
	btScalar m_allowedPenetration;
	btDispatcher* m_dispatcher;
};

#endif // AMMO_CCD_CALLBACK_H
