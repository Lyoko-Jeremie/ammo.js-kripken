export default Ammo;
declare function Ammo<T>(target?: T): Promise<T & typeof Ammo>;
declare module Ammo {
    function destroy(obj: any): void;
    function _malloc(size: number): number;
    function _free(ptr: number): void;
    const HEAP8: Int8Array;
    const HEAP16: Int16Array;
    const HEAP32: Int32Array;
    const HEAPU8: Uint8Array;
    const HEAPU16: Uint16Array;
    const HEAPU32: Uint32Array;
    const HEAPF32: Float32Array;
    const HEAPF64: Float64Array;
    /** The btIDebugDraw interface class allows hooking up a debug renderer to visually debug simulations.
     * Typical use case: create a debug drawer object, and assign it to a btCollisionWorld or btDynamicsWorld using setDebugDrawer and call debugDrawWorld.
     * A class that implements the btIDebugDraw interface has to implement the drawLine method at a minimum.
     * For color arguments the X,Y,Z components refer to Red, Green and Blue each in the range [0..1]*/
    class btIDebugDraw {
        drawLine(from: btVector3, to: btVector3, color: btVector3): void;
        drawContactPoint(pointOnB: btVector3, normalOnB: btVector3, distance: number, lifeTime: number, color: btVector3): void;
        reportErrorWarning(warningString: string): void;
        draw3dText(location: btVector3, textString: string): void;
        setDebugMode(debugMode: number): void;
        getDebugMode(): number;
    }
    class DebugDrawer {
        constructor();
        drawLine(from: btVector3, to: btVector3, color: btVector3): void;
        drawContactPoint(pointOnB: btVector3, normalOnB: btVector3, distance: number, lifeTime: number, color: btVector3): void;
        reportErrorWarning(warningString: string): void;
        draw3dText(location: btVector3, textString: string): void;
        setDebugMode(debugMode: number): void;
        getDebugMode(): number;
    }
    /** btVector3 can be used to represent 3D points and vectors.
     * It has an un-used w component to suit 16-byte alignment when btVector3 is stored in containers. This extra component can be used by derived classes (Quaternion?) or by user
     * Ideally, this class should be replaced by a platform optimized SIMD version that keeps the data in registers*/
    class btVector3 {
        constructor();
        constructor(x: number, y: number, z: number);
        /** Return the length of the vector*/
        length(): number;
        /** Return the x value*/
        x(): number;
        /** Return the y value*/
        y(): number;
        /** Return the z value*/
        z(): number;
        /** Set the x value*/
        setX(x: number): void;
        /** Set the y value*/
        setY(y: number): void;
        /** Set the z value*/
        setZ(z: number): void;
        setValue(x: number, y: number, z: number): void;
        /** Normalize this vector
         * x^2 + y^2 + z^2 = 1*/
        normalize(): void;
        /** Return a rotated version of this vector
         * @param wAxis The axis to rotate about
         * @param angle The angle to rotate by*/
        rotate(wAxis: btVector3, angle: number): btVector3;
        /** Return the dot product
         * @param v The other vector in the dot product*/
        dot(v: btVector3): number;
        /** Return the length of the vector squared*/
        length2(): number;
        /** Return the distance between the ends of this and another vector
         * This is symantically treating the vector like a point*/
        distance(v: btVector3): number;
        /** Return the distance squared between the ends of this and another vector
         * This is symantically treating the vector like a point*/
        distance2(v: btVector3): number;
        /** Return a normalized version of this vector*/
        normalized(): btVector3;
        /** Return a vector will the absolute values of each element*/
        absolute(): btVector3;
        /** Return the cross product between this and another vector
         * @param v The other vector*/
        cross(v: btVector3): btVector3;
        /** Return the linear interpolation between this and another vector
         * @param v The other vector
         * @param t The ration of this to v (t = 0 => return this, t=1 => return other)*/
        lerp(v: btVector3, t: number): btVector3;
        /** Set each element to the min of the current values and the values of another btVector3
         * @param other The other btVector3 to compare with*/
        setMin(v: btVector3): void;
        /** Set each element to the max of the current values and the values of another btVector3
         * @param other The other btVector3 to compare with*/
        setMax(v: btVector3): void;
        isZero(): boolean;
        fuzzyZero(): boolean;
        triple(v1: btVector3, v2: btVector3): number;
        closestAxis(): number;
        op_mul(x: number): btVector3;
        op_add(v: btVector3): btVector3;
        op_sub(v: btVector3): btVector3;
    }
    /** btVector3 can be used to represent 3D points and vectors.
     * It has an un-used w component to suit 16-byte alignment when btVector3 is stored in containers. This extra component can be used by derived classes (Quaternion?) or by user
     * Ideally, this class should be replaced by a platform optimized SIMD version that keeps the data in registers*/
    class btVector4 extends btVector3 {
        constructor();
        constructor(x: number, y: number, z: number, w: number);
        /** Return the w value*/
        w(): number;
        setValue(x: number, y: number, z: number, w: number): void;
    }
    class btQuadWord {
        x(): number;
        y(): number;
        z(): number;
        w(): number;
        setX(x: number): void;
        setY(y: number): void;
        setZ(z: number): void;
        setW(w: number): void;
    }
    /** The btQuaternion implements quaternion to perform linear algebra rotations in combination with btMatrix3x3, btVector3 and btTransform.*/
    class btQuaternion extends btQuadWord {
        constructor(x: number, y: number, z: number, w: number);
        setValue(x: number, y: number, z: number, w: number): void;
        /** Set the quaternion using euler angles
         * @param yaw Angle around Z
         * @param pitch Angle around Y
         * @param roll Angle around X*/
        setEulerZYX(z: number, y: number, x: number): void;
        /** Set the rotation using axis angle notation
         * @param axis The axis around which to rotate
         * @param angle The magnitude of the rotation in Radians*/
        setRotation(axis: btVector3, angle: number): void;
        /** Normalize the quaternion
         * Such that x^2 + y^2 + z^2 +w^2 = 1*/
        normalize(): void;
        /** Return the length squared of the quaternion*/
        length2(): number;
        /** Return the length of the quaternion*/
        length(): number;
        /** Return the dot product between this quaternion and another
         * @param q The other quaternion*/
        dot(q: btQuaternion): number;
        /** Return a normalized version of this quaternion*/
        normalized(): btQuaternion;
        /** Return the quaternion which is the result of Spherical Linear Interpolation between this and the other quaternion
         * @param q The other quaternion to interpolate with
         * @param t The ratio between this and q to interpolate.  If t = 0 the result is this, if t=1 the result is q.
         * Slerp interpolates assuming constant velocity.*/
        slerp(q: btQuaternion, t: number): btQuaternion;
        /** Return the axis of the rotation represented by this quaternion*/
        getAxis(): btVector3;
        /** Return the inverse of this quaternion*/
        inverse(): btQuaternion;
        /** Set the quaternion using Euler angles
         * @param yaw Angle around Y
         * @param pitch Angle around X
         * @param roll Angle around Z*/
        setEuler(yaw: number, pitch: number, roll: number): void;
        getW(): number;
        /** @todo document this and it's use*/
        farthest(qd: btQuaternion): btQuaternion;
        /** @todo document this and it's use*/
        nearest(qd: btQuaternion): btQuaternion;
        /** Return the angle of rotation represented by this quaternion*/
        getAngle(): number;
        /** Return the angle of rotation represented by this quaternion along the shortest path*/
        getAngleShortestPath(): number;
        /** Return the ***half*** angle between this quaternion and the other
         * @param q The other quaternion*/
        angle(q: btQuaternion): number;
        /** Return the angle between this quaternion and the other along the shortest path
         * @param q The other quaternion*/
        angleShortestPath(q: btQuaternion): number;
        /** Return the sum of this quaternion and the other
         * @param q2 The other quaternion*/
        op_add(q: btQuaternion): btQuaternion;
        /** Return the difference between this quaternion and the other
         * @param q2 The other quaternion*/
        op_sub(q: btQuaternion): btQuaternion;
        /** Return a scaled version of this quaternion
         * @param s The scale factor*/
        op_mul(s: number): btQuaternion;
        op_mulq(q: btQuaternion): btQuaternion;
        /** Return an inversely scaled versionof this quaternion
         * @param s The inverse scale factor*/
        op_div(s: number): btQuaternion;
    }
    /** The btMatrix3x3 class implements a 3x3 rotation matrix, to perform linear algebra in combination with btQuaternion, btTransform and btVector3.
     * Make sure to only include a pure orthogonal matrix without scaling.*/
    class btMatrix3x3 {
        /** Set the matrix from euler angles YPR around ZYX axes
         * @param eulerX Roll about X axis
         * @param eulerY Pitch around Y axis
         * @param eulerZ Yaw aboud Z axis
         *
         * These angles are used to produce a rotation matrix. The euler
         * angles are applied in ZYX order. I.e a vector is first rotated
         * about X then Y and then Z*/
        setEulerZYX(ex: number, ey: number, ez: number): void;
        /** Get the matrix represented as a quaternion
         * @param q The quaternion which will be set*/
        getRotation(q: btQuaternion): void;
        /** Get a row of the matrix as a vector
         *  @param i Row number 0 indexed*/
        getRow(y: number): btVector3;
        /** Get a column of the matrix as a vector
         *  @param i Column number 0 indexed*/
        getColumn(i: number): btVector3;
        /** Set the matrix from a quaternion
         *  @param q The Quaternion to match*/
        setRotation(q: btQuaternion): void;
        /** Return the determinant of the matrix*/
        determinant(): number;
        /** Return the transpose of the matrix*/
        transpose(): btMatrix3x3;
        /** Return the inverse of the matrix*/
        inverse(): btMatrix3x3;
    }
    /** The btTransform class supports rigid transforms with only translation and rotation and no scaling/shear.
     * It can be used in combination with btVector3, btQuaternion and btMatrix3x3 linear algebra classes.*/
    class btTransform {
        constructor();
        constructor(q: btQuaternion, v: btVector3);
        /** Set this transformation to the identity*/
        setIdentity(): void;
        /** Set the translational element
         * @param origin The vector to set the translation to*/
        setOrigin(origin: btVector3): void;
        /** Set the rotational element by btQuaternion*/
        setRotation(rotation: btQuaternion): void;
        /** Return the origin vector translation*/
        getOrigin(): btVector3;
        /** Return a quaternion representing the rotation*/
        getRotation(): btQuaternion;
        /** Return the basis matrix for the rotation*/
        getBasis(): btMatrix3x3;
        /** Set from an array
         * @param m A pointer to a 15 element array (12 rotation(row major padded on the right by 1), and 3 translation*/
        setFromOpenGLMatrix(m: ReadonlyArray<number>): void;
        /** Fill an array representation
         * @param m A pointer to a 15 element array (12 rotation(row major padded on the right by 1), and 3 translation*/
        getOpenGLMatrix(m: ReadonlyArray<number>): void;
        /** Set the rotational element by btMatrix3x3*/
        setBasis(basis: btMatrix3x3): void;
        /** Set the current transform as the value of the product of two transforms
         * @param t1 Transform 1
         * @param t2 Transform 2
         * This = Transform1 * Transform2*/
        mult(t1: btTransform, t2: btTransform): void;
        /** Return the inverse of this transform times the other transform
         * @param t The other transform
         * return this.inverse() * the other*/
        inverseTimes(t: btTransform): btTransform;
        /** Return the inverse of this transform*/
        inverse(): btTransform;
        invXform(inVec: btVector3): btVector3;
        /** Return the transform of the vector*/
        op_mul(t: btTransform): btTransform;
    }
    /** The btMotionState interface class allows the dynamics world to synchronize and interpolate the updated world transforms with graphics
     * For optimizations, potentially only moving objects get synchronized (using setWorldPosition/setWorldOrientation)*/
    class btMotionState {
        getWorldTransform(worldTrans: btTransform): void;
        /** Bullet only calls the update of worldtransform for active objects*/
        setWorldTransform(worldTrans: btTransform): void;
    }
    class MotionState {
        constructor();
        getWorldTransform(worldTrans: btTransform): void;
        setWorldTransform(worldTrans: btTransform): void;
    }
    class btDefaultMotionState extends btMotionState {
        constructor(startTrans?: btTransform, centerOfMassOffset?: btTransform);
        get_m_graphicsWorldTrans(): btTransform;
        set_m_graphicsWorldTrans(m_graphicsWorldTrans: btTransform): void;
        m_graphicsWorldTrans: btTransform;
    }
    /** btCollisionObject can be used to manage collision detection objects.
     * btCollisionObject maintains all information that is needed for a collision detection: Shape, Transform and AABB proxy.
     * They can be added to the btCollisionWorld.*/
    class btCollisionObject {
        setAnisotropicFriction(anisotropicFriction: btVector3, frictionMode: number): void;
        getCollisionShape(): btCollisionShape;
        setContactProcessingThreshold(contactProcessingThreshold: number): void;
        setActivationState(newState: number): void;
        forceActivationState(newState: number): void;
        activate(forceActivation?: boolean): void;
        isActive(): boolean;
        isKinematicObject(): boolean;
        isStaticObject(): boolean;
        isStaticOrKinematicObject(): boolean;
        getRestitution(): number;
        getFriction(): number;
        getRollingFriction(): number;
        setRestitution(rest: number): void;
        setFriction(frict: number): void;
        setRollingFriction(frict: number): void;
        getWorldTransform(): btTransform;
        getCollisionFlags(): number;
        setCollisionFlags(flags: number): void;
        setWorldTransform(worldTrans: btTransform): void;
        getInterpolationWorldTransform(): btTransform;
        setInterpolationWorldTransform(trans: btTransform): void;
        setInterpolationLinearVelocity(linvel: btVector3): void;
        setInterpolationAngularVelocity(angvel: btVector3): void;
        getInterpolationLinearVelocity(): btVector3;
        getInterpolationAngularVelocity(): btVector3;
        setCollisionShape(collisionShape: btCollisionShape): void;
        setCcdMotionThreshold(ccdMotionThreshold: number): void;
        setCcdSweptSphereRadius(radius: number): void;
        getUserIndex(): number;
        setUserIndex(index: number): void;
        getUserPointer(): unknown;
        setUserPointer(userPointer: unknown): void;
        getBroadphaseHandle(): btBroadphaseProxy;
    }
    class btCollisionObjectWrapper {
        getWorldTransform(): btTransform;
        getCollisionObject(): btCollisionObject;
        getCollisionShape(): btCollisionShape;
    }
    class LocalRayResult {
        get_m_collisionObject(): btCollisionObject;
        set_m_collisionObject(m_collisionObject: btCollisionObject): void;
        m_collisionObject: btCollisionObject;
        get_m_hitNormalLocal(): btVector3;
        set_m_hitNormalLocal(m_hitNormalLocal: btVector3): void;
        m_hitNormalLocal: btVector3;
        get_m_hitFraction(): number;
        set_m_hitFraction(m_hitFraction: number): void;
        m_hitFraction: number;
    }
    /** RayResultCallback is used to report new raycast results*/
    class RayResultCallback {
        addSingleResult(rayResult: LocalRayResult, normalInWorldSpace: boolean): number;
        hasHit(): boolean;
        get_m_collisionFilterGroup(): number;
        set_m_collisionFilterGroup(m_collisionFilterGroup: number): void;
        m_collisionFilterGroup: number;
        get_m_collisionFilterMask(): number;
        set_m_collisionFilterMask(m_collisionFilterMask: number): void;
        m_collisionFilterMask: number;
        get_m_closestHitFraction(): number;
        set_m_closestHitFraction(m_closestHitFraction: number): void;
        m_closestHitFraction: number;
        get_m_collisionObject(): btCollisionObject;
        set_m_collisionObject(m_collisionObject: btCollisionObject): void;
        m_collisionObject: btCollisionObject;
        get_m_flags(): number;
        set_m_flags(m_flags: number): void;
        /** @BP Mod - Custom flags, currently used to enable backface culling on tri-meshes, see btRaycastCallback.h. Apply any of the EFlags defined there on m_flags here to invoke.*/
        m_flags: number;
    }
    class ConcreteRayResultCallback {
        constructor();
        addSingleResult(rayResult: LocalRayResult, normalInWorldSpace: boolean): number;
    }
    /** RayResultCallback is used to report new raycast results*/
    class ClosestRayResultCallback extends RayResultCallback {
        constructor(from: btVector3, to: btVector3);
        get_m_rayFromWorld(): btVector3;
        set_m_rayFromWorld(m_rayFromWorld: btVector3): void;
        /** used to calculate hitPointWorld from hitFraction*/
        m_rayFromWorld: btVector3;
        get_m_rayToWorld(): btVector3;
        set_m_rayToWorld(m_rayToWorld: btVector3): void;
        m_rayToWorld: btVector3;
        get_m_hitNormalWorld(): btVector3;
        set_m_hitNormalWorld(m_hitNormalWorld: btVector3): void;
        m_hitNormalWorld: btVector3;
        get_m_hitPointWorld(): btVector3;
        set_m_hitPointWorld(m_hitPointWorld: btVector3): void;
        m_hitPointWorld: btVector3;
    }
    class btConstCollisionObjectArray {
        size(): number;
        at(n: number): btCollisionObject;
    }
    class btCollisionObjectArray {
        size(): number;
        at(n: number): btCollisionObject;
    }
    class btScalarArray {
        size(): number;
        at(n: number): number;
    }
    /** RayResultCallback is used to report new raycast results*/
    class AllHitsRayResultCallback extends RayResultCallback {
        constructor(from: btVector3, to: btVector3);
        get_m_collisionObjects(): btConstCollisionObjectArray;
        set_m_collisionObjects(m_collisionObjects: btConstCollisionObjectArray): void;
        m_collisionObjects: btConstCollisionObjectArray;
        get_m_rayFromWorld(): btVector3;
        set_m_rayFromWorld(m_rayFromWorld: btVector3): void;
        /** used to calculate hitPointWorld from hitFraction*/
        m_rayFromWorld: btVector3;
        get_m_rayToWorld(): btVector3;
        set_m_rayToWorld(m_rayToWorld: btVector3): void;
        m_rayToWorld: btVector3;
        get_m_hitNormalWorld(): btVector3Array;
        set_m_hitNormalWorld(m_hitNormalWorld: btVector3Array): void;
        m_hitNormalWorld: btVector3Array;
        get_m_hitPointWorld(): btVector3Array;
        set_m_hitPointWorld(m_hitPointWorld: btVector3Array): void;
        m_hitPointWorld: btVector3Array;
        get_m_hitFractions(): btScalarArray;
        set_m_hitFractions(m_hitFractions: btScalarArray): void;
        m_hitFractions: btScalarArray;
    }
    /** ManifoldContactPoint collects and maintains persistent contactpoints.
     * used to improve stability and performance of rigidbody dynamics response.*/
    class btManifoldPoint {
        getPositionWorldOnA(): btVector3;
        getPositionWorldOnB(): btVector3;
        /** this returns the most recent applied impulse, to satisfy contact constraints by the constraint solver*/
        getAppliedImpulse(): number;
        getDistance(): number;
        get_m_localPointA(): btVector3;
        set_m_localPointA(m_localPointA: btVector3): void;
        m_localPointA: btVector3;
        get_m_localPointB(): btVector3;
        set_m_localPointB(m_localPointB: btVector3): void;
        m_localPointB: btVector3;
        get_m_positionWorldOnB(): btVector3;
        set_m_positionWorldOnB(m_positionWorldOnB: btVector3): void;
        m_positionWorldOnB: btVector3;
        get_m_positionWorldOnA(): btVector3;
        set_m_positionWorldOnA(m_positionWorldOnA: btVector3): void;
        /** m_positionWorldOnA is redundant information, see getPositionWorldOnA(), but for clarity*/
        m_positionWorldOnA: btVector3;
        get_m_normalWorldOnB(): btVector3;
        set_m_normalWorldOnB(m_normalWorldOnB: btVector3): void;
        m_normalWorldOnB: btVector3;
        get_m_userPersistentData(): any;
        set_m_userPersistentData(m_userPersistentData: any): void;
        m_userPersistentData: any;
    }
    /** ContactResultCallback is used to report contact points*/
    class ContactResultCallback {
        addSingleResult(cp: btManifoldPoint, colObj0Wrap: btCollisionObjectWrapper, partId0: number, index0: number, colObj1Wrap: btCollisionObjectWrapper, partId1: number, index1: number): number;
    }
    class ConcreteContactResultCallback {
        constructor();
        addSingleResult(cp: btManifoldPoint, colObj0Wrap: btCollisionObjectWrapper, partId0: number, index0: number, colObj1Wrap: btCollisionObjectWrapper, partId1: number, index1: number): number;
    }
    /** LocalShapeInfo gives extra information for complex shapes
     * Currently, only btTriangleMeshShape is available, so it just contains triangleIndex and subpart*/
    class LocalShapeInfo {
        get_m_shapePart(): number;
        set_m_shapePart(m_shapePart: number): void;
        m_shapePart: number;
        get_m_triangleIndex(): number;
        set_m_triangleIndex(m_triangleIndex: number): void;
        m_triangleIndex: number;
    }
    class LocalConvexResult {
        constructor(hitCollisionObject: btCollisionObject, localShapeInfo: LocalShapeInfo, hitNormalLocal: btVector3, hitPointLocal: btVector3, hitFraction: number);
        get_m_hitCollisionObject(): btCollisionObject;
        set_m_hitCollisionObject(m_hitCollisionObject: btCollisionObject): void;
        m_hitCollisionObject: btCollisionObject;
        get_m_localShapeInfo(): LocalShapeInfo;
        set_m_localShapeInfo(m_localShapeInfo: LocalShapeInfo): void;
        m_localShapeInfo: LocalShapeInfo;
        get_m_hitNormalLocal(): btVector3;
        set_m_hitNormalLocal(m_hitNormalLocal: btVector3): void;
        m_hitNormalLocal: btVector3;
        get_m_hitPointLocal(): btVector3;
        set_m_hitPointLocal(m_hitPointLocal: btVector3): void;
        m_hitPointLocal: btVector3;
        get_m_hitFraction(): number;
        set_m_hitFraction(m_hitFraction: number): void;
        m_hitFraction: number;
    }
    /** RayResultCallback is used to report new raycast results*/
    class ConvexResultCallback {
        hasHit(): boolean;
        get_m_collisionFilterGroup(): number;
        set_m_collisionFilterGroup(m_collisionFilterGroup: number): void;
        m_collisionFilterGroup: number;
        get_m_collisionFilterMask(): number;
        set_m_collisionFilterMask(m_collisionFilterMask: number): void;
        m_collisionFilterMask: number;
        get_m_closestHitFraction(): number;
        set_m_closestHitFraction(m_closestHitFraction: number): void;
        m_closestHitFraction: number;
    }
    /** RayResultCallback is used to report new raycast results*/
    class ClosestConvexResultCallback extends ConvexResultCallback {
        constructor(convexFromWorld: btVector3, convexToWorld: btVector3);
        get_m_hitCollisionObject(): btCollisionObject;
        set_m_hitCollisionObject(m_hitCollisionObject: btCollisionObject): void;
        m_hitCollisionObject: btCollisionObject;
        get_m_convexFromWorld(): btVector3;
        set_m_convexFromWorld(m_convexFromWorld: btVector3): void;
        /** used to calculate hitPointWorld from hitFraction*/
        m_convexFromWorld: btVector3;
        get_m_convexToWorld(): btVector3;
        set_m_convexToWorld(m_convexToWorld: btVector3): void;
        m_convexToWorld: btVector3;
        get_m_hitNormalWorld(): btVector3;
        set_m_hitNormalWorld(m_hitNormalWorld: btVector3): void;
        m_hitNormalWorld: btVector3;
        get_m_hitPointWorld(): btVector3;
        set_m_hitPointWorld(m_hitPointWorld: btVector3): void;
        m_hitPointWorld: btVector3;
    }
    /** The btCollisionShape class provides an interface for collision shapes that can be shared among btCollisionObjects.*/
    class btCollisionShape {
        setLocalScaling(scaling: btVector3): void;
        getLocalScaling(): btVector3;
        calculateLocalInertia(mass: number, inertia: btVector3): void;
        setMargin(margin: number): void;
        getMargin(): number;
        /** getAngularMotionDisc returns the maximus radius needed for Conservative Advancement to handle time-of-impact with rotations.*/
        getAngularMotionDisc(): number;
        isConvex(): boolean;
        isConcave(): boolean;
        isCompound(): boolean;
        /** isInfinite is used to catch simulation error (aabb check)*/
        isInfinite(): boolean;
        getShapeType(): number;
        /** debugging support*/
        getName(): string;
        isPolyhedral(): boolean;
        getContactBreakingThreshold(defaultContactThresholdFactor: number): number;
        /** getAabb returns the axis aligned bounding box in the coordinate frame of the given transform t.*/
        getAabb(t: btTransform, aabbMin: btVector3, aabbMax: btVector3): void;
    }
    /** The btConvexShape is an abstract shape interface, implemented by all convex shapes such as btBoxShape, btConvexHullShape etc.
     * It describes general convex shapes using the localGetSupportingVertex interface, used by collision detectors such as btGjkPairDetector.*/
    class btConvexShape extends btCollisionShape {
    }
    /** The btConvexTriangleMeshShape is a convex hull of a triangle mesh, but the performance is not as good as btConvexHullShape.
     * A small benefit of this class is that it uses the btStridingMeshInterface, so you can avoid the duplication of the triangle mesh data. Nevertheless, most users should use the much better performing btConvexHullShape instead.*/
    class btConvexTriangleMeshShape extends btConvexShape {
        constructor(meshInterface: btStridingMeshInterface, calcAabb?: boolean);
    }
    /** The btBoxShape is a box primitive around the origin, its sides axis aligned with length specified by half extents, in local shape coordinates. When used as part of a btCollisionObject or btRigidBody it will be an oriented box in world space.*/
    class btBoxShape extends btCollisionShape {
        constructor(boxHalfExtents: btVector3);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    /** The btCapsuleShape represents a capsule around the Y axis, there is also the btCapsuleShapeX aligned around the X axis and btCapsuleShapeZ around the Z axis.
     * The total height is height+2*radius, so the height is just the height between the center of each 'sphere' of the capsule caps.
     * The btCapsuleShape is a convex hull of two spheres. The btMultiSphereShape is a more general collision shape that takes the convex hull of multiple sphere, so it can also represent a capsule when just using two spheres.*/
    class btCapsuleShape extends btCollisionShape {
        constructor(radius: number, height: number);
        setMargin(margin: number): void;
        getMargin(): number;
        getUpAxis(): number;
        getRadius(): number;
        getHalfHeight(): number;
    }
    /** btCapsuleShapeX represents a capsule around the Z axis
     * the total height is height+2*radius, so the height is just the height between the center of each 'sphere' of the capsule caps.*/
    class btCapsuleShapeX extends btCapsuleShape {
        constructor(radius: number, height: number);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    /** btCapsuleShapeZ represents a capsule around the Z axis
     * the total height is height+2*radius, so the height is just the height between the center of each 'sphere' of the capsule caps.*/
    class btCapsuleShapeZ extends btCapsuleShape {
        constructor(radius: number, height: number);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    /** The btCylinderShape class implements a cylinder shape primitive, centered around the origin. Its central axis aligned with the Y axis. btCylinderShapeX is aligned with the X axis and btCylinderShapeZ around the Z axis.*/
    class btCylinderShape extends btCollisionShape {
        constructor(halfExtents: btVector3);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    class btCylinderShapeX extends btCylinderShape {
        constructor(halfExtents: btVector3);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    class btCylinderShapeZ extends btCylinderShape {
        constructor(halfExtents: btVector3);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    /** The btSphereShape implements an implicit sphere, centered around a local origin with radius.*/
    class btSphereShape extends btCollisionShape {
        constructor(radius: number);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    /** The btMultiSphereShape represents the convex hull of a collection of spheres. You can create special capsules or other smooth volumes.
     * It is possible to animate the spheres for deformation, but call 'recalcLocalAabb' after changing any sphere position/radius*/
    class btMultiSphereShape extends btCollisionShape {
        constructor(positions: btVector3, radii: ReadonlyArray<number>, numPoints: number);
    }
    /** The btConeShape implements a cone shape primitive, centered around the origin and aligned with the Y axis. The btConeShapeX is aligned around the X axis and btConeShapeZ around the Z axis.*/
    class btConeShape extends btCollisionShape {
        constructor(radius: number, height: number);
    }
    /** btConeShape implements a Cone shape, around the X axis*/
    class btConeShapeX extends btConeShape {
        constructor(radius: number, height: number);
    }
    /** btConeShapeZ implements a Cone shape, around the Z axis*/
    class btConeShapeZ extends btConeShape {
        constructor(radius: number, height: number);
    }
    class btIntArray {
        size(): number;
        at(n: number): number;
    }
    class btFace {
        get_m_indices(): btIntArray;
        set_m_indices(m_indices: btIntArray): void;
        m_indices: btIntArray;
        get_m_plane(): ReadonlyArray<number>;
        set_m_plane(m_plane: ReadonlyArray<number>): void;
        m_plane: ReadonlyArray<number>;
    }
    class btVector3Array {
        size(): number;
        at(n: number): btVector3;
    }
    class btFaceArray {
        size(): number;
        at(n: number): btFace;
    }
    class btConvexPolyhedron {
        get_m_vertices(): btVector3Array;
        set_m_vertices(m_vertices: btVector3Array): void;
        m_vertices: btVector3Array;
        get_m_faces(): btFaceArray;
        set_m_faces(m_faces: btFaceArray): void;
        m_faces: btFaceArray;
    }
    /** The btConvexHullShape implements an implicit convex hull of an array of vertices.
     * Bullet provides a general and fast collision detector for convex shapes based on GJK and EPA using localGetSupportingVertex.*/
    class btConvexHullShape extends btCollisionShape {
        constructor(points?: ReadonlyArray<number>, numPoints?: number);
        addPoint(point: btVector3, recalculateLocalAABB?: boolean): void;
        setMargin(margin: number): void;
        getMargin(): number;
        getNumVertices(): number;
        /** optional method mainly used to generate multiple contact points by clipping polyhedral features (faces/edges)
         * experimental/work-in-progress*/
        initializePolyhedralFeatures(shiftVerticesByMargin: number): boolean;
        recalcLocalAabb(): void;
        getConvexPolyhedron(): btConvexPolyhedron;
        getVertex(index: number, vtx: btVector3): void;
        getEdge(index: number, pa: btVector3, pb: btVector3): void;
        getNumEdges(): number;
        getNumPlanes(): number;
        getNumPoints(): number;
        getScaledPoint(index: number): btVector3;
        isInside(pt: btVector3, tolerance: number): boolean;
    }
    /** The btShapeHull class takes a btConvexShape, builds a simplified convex hull using btConvexHull and provides triangle indices and vertices.
     * It can be useful for to simplify a complex convex object and for visualization of a non-polyhedral convex object.
     * It approximates the convex hull using the supporting vertex of 42 directions.*/
    class btShapeHull {
        constructor(shape: btConvexShape);
        buildHull(margin: number): boolean;
        numVertices(): number;
        getVertexPointer(): btVector3;
    }
    /** The btCompoundShape allows to store multiple other btCollisionShapes
     * This allows for moving concave collision objects. This is more general then the static concave btBvhTriangleMeshShape.
     * It has an (optional) dynamic aabb tree to accelerate early rejection tests.
     * @todo: This aabb tree can also be use to speed up ray tests on btCompoundShape, see http://code.google.com/p/bullet/issues/detail?id=25
     * Currently, removal of child shapes is only supported when disabling the aabb tree (pass 'false' in the constructor of btCompoundShape)*/
    class btCompoundShape extends btCollisionShape {
        constructor(enableDynamicAabbTree?: boolean);
        addChildShape(localTransform: btTransform, shape: btCollisionShape): void;
        /** Remove all children shapes that contain the specified shape*/
        removeChildShape(shape: btCollisionShape): void;
        removeChildShapeByIndex(childShapeindex: number): void;
        getNumChildShapes(): number;
        getChildShape(index: number): btCollisionShape;
        /** set a new transform for a child, and update internal data structures (local aabb and dynamic tree)*/
        updateChildTransform(childIndex: number, newChildTransform: btTransform, shouldRecalculateLocalAabb?: boolean): void;
        getChildTransform(index: number): btTransform;
        /** Re-calculate the local Aabb. Is called at the end of removeChildShapes.
         * 	Use this yourself if you modify the children or their transforms.*/
        recalculateLocalAabb(): void;
        getUpdateRevision(): number;
        setMargin(margin: number): void;
        getMargin(): number;
    }
    /** The btStridingMeshInterface is the interface class for high performance generic access to triangle meshes, used in combination with btBvhTriangleMeshShape and some other collision shapes.
     * Using index striding of 3*sizeof(integer) it can use triangle arrays, using index striding of 1*sizeof(integer) it can handle triangle strips.
     * It allows for sharing graphics and collision meshes. Also it provides locking/unlocking of graphics meshes that are in gpu memory.*/
    class btStridingMeshInterface {
        setScaling(scaling: btVector3): void;
    }
    class btIndexedMesh {
        get_m_numTriangles(): number;
        set_m_numTriangles(m_numTriangles: number): void;
        m_numTriangles: number;
    }
    class btIndexedMeshArray {
        size(): number;
        at(n: number): btIndexedMesh;
    }
    /** The btTriangleMesh class is a convenience class derived from btTriangleIndexVertexArray, that provides storage for a concave triangle mesh. It can be used as data for the btBvhTriangleMeshShape.
     * It allows either 32bit or 16bit indices, and 4 (x-y-z-w) or 3 (x-y-z) component vertices.
     * If you want to share triangle/index data between graphics mesh and collision mesh (btBvhTriangleMeshShape), you can directly use btTriangleIndexVertexArray or derive your own class from btStridingMeshInterface.
     * Performance of btTriangleMesh and btTriangleIndexVertexArray used in a btBvhTriangleMeshShape is the same.*/
    class btTriangleMesh extends btStridingMeshInterface {
        constructor(use32bitIndices?: boolean, use4componentVertices?: boolean);
        /** By default addTriangle won't search for duplicate vertices, because the search is very slow for large triangle meshes.
         * In general it is better to directly use btTriangleIndexVertexArray instead.*/
        addTriangle(vertex0: btVector3, vertex1: btVector3, vertex2: btVector3, removeDuplicateVertices?: boolean): void;
        /** findOrAddVertex is an internal method, use addTriangle instead*/
        findOrAddVertex(vertex: btVector3, removeDuplicateVertices: boolean): number;
        /** addIndex is an internal method, use addTriangle instead*/
        addIndex(index: number): void;
        getIndexedMeshArray(): btIndexedMeshArray;
    }
    type PHY_ScalarType = "PHY_FLOAT" | "PHY_DOUBLE" | "PHY_INTEGER" | "PHY_SHORT" | "PHY_FIXEDPOINT88" | "PHY_UCHAR";
    /** The btConcaveShape class provides an interface for non-moving (static) concave shapes.
     * It has been implemented by the btStaticPlaneShape, btBvhTriangleMeshShape and btHeightfieldTerrainShape.*/
    class btConcaveShape extends btCollisionShape {
    }
    /** The btEmptyShape is a collision shape without actual collision detection shape, so most users should ignore this class.
     * It can be replaced by another shape during runtime, but the inertia tensor should be recomputed.*/
    class btEmptyShape extends btConcaveShape {
        constructor();
    }
    /** The btStaticPlaneShape simulates an infinite non-moving (static) collision plane.*/
    class btStaticPlaneShape extends btConcaveShape {
        constructor(planeNormal: btVector3, planeConstant: number);
    }
    /** The btTriangleMeshShape is an internal concave triangle mesh interface. Don't use this class directly, use btBvhTriangleMeshShape instead.*/
    class btTriangleMeshShape extends btConcaveShape {
    }
    /** The btBvhTriangleMeshShape is a static-triangle mesh shape, it can only be used for fixed/non-moving objects.
     * If you required moving concave triangle meshes, it is recommended to perform convex decomposition
     * using HACD, see Bullet/Demos/ConvexDecompositionDemo.
     * Alternatively, you can use btGimpactMeshShape for moving concave triangle meshes.
     * btBvhTriangleMeshShape has several optimizations, such as bounding volume hierarchy and
     * cache friendly traversal for PlayStation 3 Cell SPU.
     * It is recommended to enable useQuantizedAabbCompression for better memory usage.
     * It takes a triangle mesh as input, for example a btTriangleMesh or btTriangleIndexVertexArray. The btBvhTriangleMeshShape class allows for triangle mesh deformations by a refit or partialRefit method.
     * Instead of building the bounding volume hierarchy acceleration structure, it is also possible to serialize (save) and deserialize (load) the structure from disk.
     * See Demos\ConcaveDemo\ConcavePhysicsDemo.cpp for an example.*/
    class btBvhTriangleMeshShape extends btTriangleMeshShape {
        constructor(meshInterface: btStridingMeshInterface, useQuantizedAabbCompression: boolean, buildBvh?: boolean);
        getOwnsBvh(): boolean;
        usesQuantizedAabbCompression(): boolean;
        buildOptimizedBvh(): void;
        refitTree(aabbMin: btVector3, aabbMax: btVector3): void;
        /** for a fast incremental refit of parts of the tree. Note: the entire AABB of the tree will become more conservative, it never shrinks*/
        partialRefitTree(aabbMin: btVector3, aabbMax: btVector3): void;
    }
    /** The btScaledBvhTriangleMeshShape allows to instance a scaled version of an existing btBvhTriangleMeshShape.
     * Note that each btBvhTriangleMeshShape still can have its own local scaling, independent from this btScaledBvhTriangleMeshShape 'localScaling'*/
    class btScaledBvhTriangleMeshShape extends btConcaveShape {
        constructor(childShape: btBvhTriangleMeshShape, localScaling: btVector3);
        getChildShape(): btBvhTriangleMeshShape;
    }
    class btHeightfieldTerrainShape extends btConcaveShape {
        constructor(heightStickWidth: number, heightStickLength: number, heightfieldData: unknown, heightScale: number, minHeight: number, maxHeight: number, upAxis: number, hdt: PHY_ScalarType, flipQuadEdges: boolean);
        setMargin(margin: number): void;
        getMargin(): number;
    }
    /** ! Axis aligned box*/
    class btAABB {
        constructor(V1: btVector3, V2: btVector3, V3: btVector3, margin: number);
        invalidate(): void;
        increment_margin(margin: number): void;
        copy_with_margin(other: btAABB, margin: number): void;
    }
    class btPrimitiveTriangle {
        constructor();
    }
    /** ! Helper class for colliding Bullet Triangle Shapes
     *
     * This class implements a better getAabb method than the previous btTriangleShape class*/
    class btTriangleShapeEx {
        constructor(p1: btVector3, p2: btVector3, p3: btVector3);
        /** getAabb's default implementation is brute force, expected derived classes to implement a fast dedicated version*/
        getAabb(t: btTransform, aabbMin: btVector3, aabbMax: btVector3): void;
        applyTransform(t: btTransform): void;
        buildTriPlane(plane: btVector4): void;
    }
    /** ! Prototype Base class for primitive classification
     *
     * This class is a wrapper for primitive collections.
     * This tells relevant info for the Bounding Box set classes, which take care of space classification.
     * This class can manage Compound shapes and trimeshes, and if it is managing trimesh then the  Hierarchy Bounding Box classes will take advantage of primitive Vs Box overlapping tests for getting optimal results and less Per Box compairisons.*/
    class btPrimitiveManagerBase {
        /** ! determines if this manager consist on only triangles, which special case will be optimized*/
        is_trimesh(): boolean;
        get_primitive_count(): number;
        get_primitive_box(prim_index: number, primbox: btAABB): void;
        /** ! retrieves only the points of the triangle, and the collision margin*/
        get_primitive_triangle(prim_index: number, triangle: btPrimitiveTriangle): void;
    }
    type eGIMPACT_SHAPE_TYPE = "CONST_GIMPACT_COMPOUND_SHAPE" | "CONST_GIMPACT_TRIMESH_SHAPE_PART" | "CONST_GIMPACT_TRIMESH_SHAPE";
    /** ! Helper class for tetrahedrons*/
    class btTetrahedronShapeEx {
        constructor();
        setVertices(v0: btVector3, v1: btVector3, v2: btVector3, v3: btVector3): void;
    }
    /** ! Base class for gimpact shapes*/
    class btGImpactShapeInterface extends btConcaveShape {
        /** ! performs refit operation
         *
         * 	Updates the entire Box set of this shape.
         * 	\pre postUpdate() must be called for attemps to calculating the box set, else this function
         * 		will does nothing.
         * 	\post if m_needs_update == true, then it calls calcLocalAABB();*/
        updateBound(): void;
        /** ! Tells to this object that is needed to refit the box set*/
        postUpdate(): void;
        getShapeType(): number;
        /** debugging support*/
        getName(): string;
        /** ! Base method for determinig which kind of GIMPACT shape we get*/
        getGImpactShapeType(): eGIMPACT_SHAPE_TYPE;
        /** ! Obtains the primitive manager*/
        getPrimitiveManager(): btPrimitiveManagerBase;
        /** ! Gets the number of children*/
        getNumChildShapes(): number;
        /** ! if true, then its children must get transforms.*/
        childrenHasTransform(): boolean;
        /** ! Determines if this shape has triangles*/
        needsRetrieveTriangles(): boolean;
        /** ! Determines if this shape has tetrahedrons*/
        needsRetrieveTetrahedrons(): boolean;
        getBulletTriangle(prim_index: number, triangle: btTriangleShapeEx): void;
        getBulletTetrahedron(prim_index: number, tetrahedron: btTetrahedronShapeEx): void;
        /** ! Gets the children*/
        getChildShape(index: number): btCollisionShape;
        /** ! Gets the children transform*/
        getChildTransform(index: number): btTransform;
        /** ! Sets the children transform
         *
         * 	\post You must call updateBound() for update the box set.*/
        setChildTransform(index: number, transform: btTransform): void;
    }
    /** ! compound primitive manager*/
    class CompoundPrimitiveManager extends btPrimitiveManagerBase {
        get_m_compoundShape(): btGImpactCompoundShape;
        set_m_compoundShape(m_compoundShape: btGImpactCompoundShape): void;
        m_compoundShape: btGImpactCompoundShape;
        get_primitive_count(): number;
        get_primitive_box(prim_index: number, primbox: btAABB): void;
        /** ! retrieves only the points of the triangle, and the collision margin*/
        get_primitive_triangle(prim_index: number, triangle: btPrimitiveTriangle): void;
    }
    /** ! btGImpactCompoundShape allows to handle multiple btCollisionShape objects at once
     *
     * This class only can manage Convex subshapes*/
    class btGImpactCompoundShape extends btGImpactShapeInterface {
        constructor(children_has_transform?: boolean);
        /** ! if true, then its children must get transforms.*/
        childrenHasTransform(): boolean;
        /** ! Obtains the primitive manager*/
        getPrimitiveManager(): btPrimitiveManagerBase;
        /** ! Obtains the compopund primitive manager*/
        getCompoundPrimitiveManager(): CompoundPrimitiveManager;
        /** ! Gets the number of children*/
        getNumChildShapes(): number;
        /** ! Use this method for adding children. Only Convex shapes are allowed.*/
        addChildShape(localTransform: btTransform, shape: btCollisionShape): void;
        /** ! Gets the children*/
        getChildShape(index: number): btCollisionShape;
        /** ! Retrieves the bound from a child*/
        getChildAabb(child_index: number, t: btTransform, aabbMin: btVector3, aabbMax: btVector3): void;
        /** ! Gets the children transform*/
        getChildTransform(index: number): btTransform;
        /** ! Sets the children transform
         *
         * 	\post You must call updateBound() for update the box set.*/
        setChildTransform(index: number, transform: btTransform): void;
        /** ! Calculates the exact inertia tensor for this shape*/
        calculateLocalInertia(mass: number, inertia: btVector3): void;
        /** debugging support*/
        getName(): string;
        /** ! Base method for determinig which kind of GIMPACT shape we get*/
        getGImpactShapeType(): eGIMPACT_SHAPE_TYPE;
    }
    /** ! Trimesh primitive manager
     *
     * 	Manages the info from btStridingMeshInterface object and controls the Lock/Unlock mechanism*/
    class TrimeshPrimitiveManager extends btPrimitiveManagerBase {
        get_m_margin(): number;
        set_m_margin(m_margin: number): void;
        m_margin: number;
        get_m_meshInterface(): btStridingMeshInterface;
        set_m_meshInterface(m_meshInterface: btStridingMeshInterface): void;
        m_meshInterface: btStridingMeshInterface;
        get_m_part(): number;
        set_m_part(m_part: number): void;
        m_part: number;
        get_m_lock_count(): number;
        set_m_lock_count(m_lock_count: number): void;
        m_lock_count: number;
        get_numverts(): number;
        set_numverts(numverts: number): void;
        numverts: number;
        get_type(): PHY_ScalarType;
        set_type(type: PHY_ScalarType): void;
        type: PHY_ScalarType;
        get_stride(): number;
        set_stride(stride: number): void;
        stride: number;
        get_indexstride(): number;
        set_indexstride(indexstride: number): void;
        indexstride: number;
        get_numfaces(): number;
        set_numfaces(numfaces: number): void;
        numfaces: number;
        get_indicestype(): PHY_ScalarType;
        set_indicestype(indicestype: PHY_ScalarType): void;
        indicestype: PHY_ScalarType;
        constructor(manager?: TrimeshPrimitiveManager);
        lock(): void;
        unlock(): void;
        /** ! determines if this manager consist on only triangles, which special case will be optimized*/
        is_trimesh(): boolean;
        get_vertex_count(): number;
        get_indices(face_index: number, i0: number, i1: number, i2: number): void;
        get_vertex(vertex_index: number, vertex: btVector3): void;
        get_bullet_triangle(prim_index: number, triangle: btTriangleShapeEx): void;
    }
    /** ! This class manages a sub part of a mesh supplied by the btStridingMeshInterface interface.
     *
     * - Simply create this shape by passing the btStridingMeshInterface to the constructor btGImpactMeshShapePart, then you must call updateBound() after creating the mesh
     * - When making operations with this shape, you must call <b>lock</b> before accessing to the trimesh primitives, and then call <b>unlock</b>
     * - You can handle deformable meshes with this shape, by calling postUpdate() every time when changing the mesh vertices.*/
    class btGImpactMeshShapePart extends btGImpactShapeInterface {
        constructor(meshInterface: btStridingMeshInterface, part: number);
        getTrimeshPrimitiveManager(): TrimeshPrimitiveManager;
        getVertexCount(): number;
        getVertex(vertex_index: number, vertex: btVector3): void;
        getPart(): number;
    }
    /** ! This class manages a mesh supplied by the btStridingMeshInterface interface.
     *
     * Set of btGImpactMeshShapePart parts
     * - Simply create this shape by passing the btStridingMeshInterface to the constructor btGImpactMeshShape, then you must call updateBound() after creating the mesh
     *
     * - You can handle deformable meshes with this shape, by calling postUpdate() every time when changing the mesh vertices.*/
    class btGImpactMeshShape extends btGImpactShapeInterface {
        constructor(meshInterface: btStridingMeshInterface);
        getMeshInterface(): btStridingMeshInterface;
        getMeshPartCount(): number;
        getMeshPart(index: number): btGImpactMeshShapePart;
        calculateSerializeBufferSize(): number;
    }
    class btCollisionAlgorithmConstructionInfo {
        constructor();
        constructor(dispatcher: btDispatcher, temp: number);
        get_m_dispatcher1(): btDispatcher;
        set_m_dispatcher1(m_dispatcher1: btDispatcher): void;
        m_dispatcher1: btDispatcher;
        get_m_manifold(): btPersistentManifold;
        set_m_manifold(m_manifold: btPersistentManifold): void;
        m_manifold: btPersistentManifold;
    }
    /** btCollisionAlgorithm is an collision interface that is compatible with the Broadphase and btDispatcher.
     * It is persistent over frames*/
    class btCollisionAlgorithm {
    }
    /** This class is not enabled yet (work-in-progress) to more aggressively activate objects.*/
    class btActivatingCollisionAlgorithm extends btCollisionAlgorithm {
    }
    class btGImpactCollisionAlgorithm extends btActivatingCollisionAlgorithm {
        constructor(ci: btCollisionAlgorithmConstructionInfo, body0Wrap: btCollisionObjectWrapper, body1Wrap: btCollisionObjectWrapper);
        registerAlgorithm(dispatcher: btCollisionDispatcher): void;
    }
    class btDefaultCollisionConstructionInfo {
        constructor();
    }
    /** btCollisionConfiguration allows to configure Bullet collision detection
     * stack allocator, pool memory allocators
     * @todo: describe the meaning*/
    class btDefaultCollisionConfiguration {
        constructor(info?: btDefaultCollisionConstructionInfo);
    }
    /** btPersistentManifold is a contact point cache, it stays persistent as long as objects are overlapping in the broadphase.
     * Those contact points are created by the collision narrow phase.
     * The cache can be empty, or hold 1,2,3 or 4 points. Some collision algorithms (GJK) might only add one point at a time.
     * updates/refreshes old contact points, and throw them away if necessary (distance becomes too large)
     * reduces the cache to 4 points, when more then 4 points are added, using following rules:
     * the contact point with deepest penetration is always kept, and it tries to maximuze the area covered by the points
     * note that some pairs of objects might have more then one contact manifold.*/
    class btPersistentManifold {
        constructor();
        getBody0(): btCollisionObject;
        getBody1(): btCollisionObject;
        getNumContacts(): number;
        getContactPoint(index: number): btManifoldPoint;
    }
    /** The btDispatcher interface class can be used in combination with broadphase to dispatch calculations for overlapping pairs.
     * For example for pairwise collision detection, calculating contact points stored in btPersistentManifold or user callbacks (game logic).*/
    class btDispatcher {
        getNumManifolds(): number;
        getManifoldByIndexInternal(index: number): btPersistentManifold;
    }
    /** btCollisionDispatcher supports algorithms that handle ConvexConvex and ConvexConcave collision pairs.
     * Time of Impact, Closest Points and Penetration Depth.*/
    class btCollisionDispatcher extends btDispatcher {
        constructor(conf: btDefaultCollisionConfiguration);
    }
    /** The btOverlappingPairCallback class is an additional optional broadphase user callback for adding/removing overlapping pairs, similar interface to btOverlappingPairCache.*/
    class btOverlappingPairCallback {
    }
    /** The btOverlappingPairCache provides an interface for overlapping pair management (add, remove, storage), used by the btBroadphaseInterface broadphases.
     * The btHashedOverlappingPairCache and btSortedOverlappingPairCache classes are two implementations.*/
    class btOverlappingPairCache {
        setInternalGhostPairCallback(ghostPairCallback: btOverlappingPairCallback): void;
        getNumOverlappingPairs(): number;
    }
    /** The btAxisSweep3 is an efficient implementation of the 3d axis sweep and prune broadphase.
     * It uses arrays rather then lists for storage of the 3 axis. Also it operates using 16 bit integer coordinates instead of floats.
     * For large worlds and many objects, use bt32BitAxisSweep3 or btDbvtBroadphase instead. bt32BitAxisSweep3 has higher precision and allows more then 16384 objects at the cost of more memory and bit of performance.*/
    class btAxisSweep3 {
        constructor(worldAabbMin: btVector3, worldAabbMax: btVector3, maxHandles?: number, pairCache?: btOverlappingPairCache, disableRaycastAccelerator?: boolean);
    }
    /** The btBroadphaseInterface class provides an interface to detect aabb-overlapping object pairs.
     * Some implementations for this broadphase interface include btAxisSweep3, bt32BitAxisSweep3 and btDbvtBroadphase.
     * The actual overlapping pair management, storage, adding and removing of pairs is dealt by the btOverlappingPairCache class.*/
    class btBroadphaseInterface {
        getOverlappingPairCache(): btOverlappingPairCache;
    }
    /** btCollisionConfiguration allows to configure Bullet collision detection
     * stack allocator size, default collision algorithms and persistent manifold pool size
     * @todo: describe the meaning*/
    class btCollisionConfiguration {
    }
    /** The btDbvtBroadphase implements a broadphase using two dynamic AABB bounding volume hierarchies/trees (see btDbvt).
     * One tree is used for static/non-moving objects, and another tree is used for dynamic objects. Objects can move from one tree to the other.
     * This is a very fast broadphase, especially for very dynamic worlds where many objects are moving. Its insert/add and remove of objects is generally faster than the sweep and prune broadphases btAxisSweep3 and bt32BitAxisSweep3.*/
    class btDbvtBroadphase {
        constructor();
    }
    class btBroadphaseProxy {
        get_m_collisionFilterGroup(): number;
        set_m_collisionFilterGroup(m_collisionFilterGroup: number): void;
        m_collisionFilterGroup: number;
        get_m_collisionFilterMask(): number;
        set_m_collisionFilterMask(m_collisionFilterMask: number): void;
        m_collisionFilterMask: number;
    }
    /** The btRigidBodyConstructionInfo structure provides information to create a rigid body. Setting mass to zero creates a fixed (non-dynamic) rigid body.
     * For dynamic objects, you can use the collision shape to approximate the local inertia tensor, otherwise use the zero vector (default argument)
     * You can use the motion state to synchronize the world transform between physics and graphics objects.
     * And if the motion state is provided, the rigid body will initialize its initial world transform from the motion state,
     * m_startWorldTransform is only used when you don't provide a motion state.*/
    class btRigidBodyConstructionInfo {
        constructor(mass: number, motionState: btMotionState, collisionShape: btCollisionShape, localInertia?: btVector3);
        get_m_linearDamping(): number;
        set_m_linearDamping(m_linearDamping: number): void;
        m_linearDamping: number;
        get_m_angularDamping(): number;
        set_m_angularDamping(m_angularDamping: number): void;
        m_angularDamping: number;
        get_m_friction(): number;
        set_m_friction(m_friction: number): void;
        /** best simulation results when friction is non-zero*/
        m_friction: number;
        get_m_rollingFriction(): number;
        set_m_rollingFriction(m_rollingFriction: number): void;
        /** the m_rollingFriction prevents rounded shapes, such as spheres, cylinders and capsules from rolling forever.
         * See Bullet/Demos/RollingFrictionDemo for usage*/
        m_rollingFriction: number;
        get_m_restitution(): number;
        set_m_restitution(m_restitution: number): void;
        /** best simulation results using zero restitution.*/
        m_restitution: number;
        get_m_linearSleepingThreshold(): number;
        set_m_linearSleepingThreshold(m_linearSleepingThreshold: number): void;
        m_linearSleepingThreshold: number;
        get_m_angularSleepingThreshold(): number;
        set_m_angularSleepingThreshold(m_angularSleepingThreshold: number): void;
        m_angularSleepingThreshold: number;
        get_m_additionalDamping(): boolean;
        set_m_additionalDamping(m_additionalDamping: boolean): void;
        /** Additional damping can help avoiding lowpass jitter motion, help stability for ragdolls etc.
         * Such damping is undesirable, so once the overall simulation quality of the rigid body dynamics system has improved, this should become obsolete*/
        m_additionalDamping: boolean;
        get_m_additionalDampingFactor(): number;
        set_m_additionalDampingFactor(m_additionalDampingFactor: number): void;
        m_additionalDampingFactor: number;
        get_m_additionalLinearDampingThresholdSqr(): number;
        set_m_additionalLinearDampingThresholdSqr(m_additionalLinearDampingThresholdSqr: number): void;
        m_additionalLinearDampingThresholdSqr: number;
        get_m_additionalAngularDampingThresholdSqr(): number;
        set_m_additionalAngularDampingThresholdSqr(m_additionalAngularDampingThresholdSqr: number): void;
        m_additionalAngularDampingThresholdSqr: number;
        get_m_additionalAngularDampingFactor(): number;
        set_m_additionalAngularDampingFactor(m_additionalAngularDampingFactor: number): void;
        m_additionalAngularDampingFactor: number;
    }
    /** The btRigidBody is the main class for rigid body objects. It is derived from btCollisionObject, so it keeps a pointer to a btCollisionShape.
     * It is recommended for performance and memory use to share btCollisionShape objects whenever possible.
     * There are 3 types of rigid bodies:
     * - A) Dynamic rigid bodies, with positive mass. Motion is controlled by rigid body dynamics.
     * - B) Fixed objects with zero mass. They are not moving (basically collision objects)
     * - C) Kinematic objects, which are objects without mass, but the user can move them. There is on-way interaction, and Bullet calculates a velocity based on the timestep and previous and current world transform.
     * Bullet automatically deactivates dynamic rigid bodies, when the velocity is below a threshold for a given time.
     * Deactivated (sleeping) rigid bodies don't take any processing time, except a minor broadphase collision detection impact (to allow active objects to activate/wake up sleeping objects)*/
    class btRigidBody extends btCollisionObject {
        constructor(constructionInfo: btRigidBodyConstructionInfo);
        getCenterOfMassTransform(): btTransform;
        setCenterOfMassTransform(xform: btTransform): void;
        setSleepingThresholds(linear: number, angular: number): void;
        getLinearDamping(): number;
        getAngularDamping(): number;
        setDamping(lin_damping: number, ang_damping: number): void;
        setMassProps(mass: number, inertia: btVector3): void;
        getLinearFactor(): btVector3;
        setLinearFactor(linearFactor: btVector3): void;
        applyTorque(torque: btVector3): void;
        /** XXX AMMO local addition to bullet*/
        applyLocalTorque(torque: btVector3): void;
        applyForce(force: btVector3, rel_pos: btVector3): void;
        applyCentralForce(force: btVector3): void;
        /** XXX AMMO local addition to bullet*/
        applyCentralLocalForce(force: btVector3): void;
        applyTorqueImpulse(torque: btVector3): void;
        applyImpulse(impulse: btVector3, rel_pos: btVector3): void;
        applyCentralImpulse(impulse: btVector3): void;
        updateInertiaTensor(): void;
        getInvMass(): number;
        getInvInertiaDiagLocal(): btVector3;
        getInvInertiaTensorWorld(): btMatrix3x3;
        getLinearVelocity(): btVector3;
        getAngularVelocity(): btVector3;
        setLinearVelocity(lin_vel: btVector3): void;
        setAngularVelocity(ang_vel: btVector3): void;
        /** btMotionState allows to automatic synchronize the world transform for active objects*/
        getMotionState(): btMotionState;
        setMotionState(motionState: btMotionState): void;
        getAngularFactor(): btVector3;
        setAngularFactor(angularFactor: btVector3): void;
        /** to keep collision detection and dynamics separate we don't store a rigidbody pointer
         * but a rigidbody is derived from btCollisionObject, so we can safely perform an upcast*/
        upcast(colObj: btCollisionObject): btRigidBody;
        getAabb(aabbMin: btVector3, aabbMax: btVector3): void;
        applyGravity(): void;
        getGravity(): btVector3;
        proceedToTransform(newTrans: btTransform): void;
        computeImpulseDenominator(pos: btVector3, normal: btVector3): number;
        getConstraintRef(index: number): btTypedConstraint;
        setGravity(acceleration: btVector3): void;
        getBroadphaseProxy(): btBroadphaseProxy;
        clearForces(): void;
        setFlags(flags: number): void;
        getFlags(): number;
        getCenterOfMassPosition(): btVector3;
        getOrientation(): btQuaternion;
        getTotalForce(): btVector3;
        getTotalTorque(): btVector3;
        setInvInertiaDiagLocal(diagInvInertia: btVector3): void;
        getVelocityInLocalPoint(rel_pos: btVector3): btVector3;
        translate(v: btVector3): void;
        getNumConstraintRefs(): number;
        addConstraintRef(c: btTypedConstraint): void;
        removeConstraintRef(c: btTypedConstraint): void;
        computeGyroscopicForce(maxGyroscopicForce: number): btVector3;
        /** is this rigidbody added to a btCollisionWorld/btDynamicsWorld/btBroadphase?*/
        isInWorld(): boolean;
        getLinearSleepingThreshold(): number;
        getAngularSleepingThreshold(): number;
    }
    class btConstraintSetting {
        constructor();
        get_m_tau(): number;
        set_m_tau(m_tau: number): void;
        m_tau: number;
        get_m_damping(): number;
        set_m_damping(m_damping: number): void;
        m_damping: number;
        get_m_impulseClamp(): number;
        set_m_impulseClamp(m_impulseClamp: number): void;
        m_impulseClamp: number;
    }
    /** TypedConstraint is the baseclass for Bullet constraints and vehicles*/
    class btTypedConstraint {
        /** enableFeedback will allow to read the applied linear and angular impulse
         * use getAppliedImpulse, getAppliedLinearImpulse and getAppliedAngularImpulse to read feedback information*/
        enableFeedback(needsFeedback: boolean): void;
        getBreakingImpulseThreshold(): number;
        setBreakingImpulseThreshold(threshold: number): void;
        /** return the local value of parameter*/
        getParam(num: number, axis: number): number;
        /** override the default global value of a parameter (such as ERP or CFM), optionally provide the axis (0..5).
         * If no axis is provided, it uses the default axis for this constraint.*/
        setParam(num: number, value: number, axis: number): void;
        getConstraintType(): number;
        /** getAppliedImpulse is an estimated total applied impulse.
         * This feedback could be used to determine breaking constraints or playing sounds.*/
        getAppliedImpulse(): number;
        getUserConstraintType(): number;
        setUserConstraintType(userConstraintType: number): void;
        getUserConstraintId(): number;
        setUserConstraintId(uid: number): void;
        isEnabled(): boolean;
        setEnabled(enabled: boolean): void;
    }
    type btConstraintParams = "BT_CONSTRAINT_ERP" | "BT_CONSTRAINT_STOP_ERP" | "BT_CONSTRAINT_CFM" | "BT_CONSTRAINT_STOP_CFM";
    /** point to point constraint between two rigidbodies each with a pivotpoint that descibes the 'ballsocket' location in local space*/
    class btPoint2PointConstraint extends btTypedConstraint {
        constructor(rbA: btRigidBody, rbB: btRigidBody, pivotInA: btVector3, pivotInB: btVector3);
        constructor(rbA: btRigidBody, pivotInA: btVector3);
        setPivotA(pivotA: btVector3): void;
        setPivotB(pivotB: btVector3): void;
        getPivotInA(): btVector3;
        getPivotInB(): btVector3;
        get_m_setting(): btConstraintSetting;
        set_m_setting(m_setting: btConstraintSetting): void;
        m_setting: btConstraintSetting;
    }
    /** btGeneric6DofConstraint between two rigidbodies each with a pivotpoint that descibes the axis location in local space
     *
     * btGeneric6DofConstraint can leave any of the 6 degree of freedom 'free' or 'locked'.
     * currently this limit supports rotational motors<br>
     * <ul>
     * <li> For Linear limits, use btGeneric6DofConstraint.setLinearUpperLimit, btGeneric6DofConstraint.setLinearLowerLimit. You can set the parameters with the btTranslationalLimitMotor structure accsesible through the btGeneric6DofConstraint.getTranslationalLimitMotor method.
     * At this moment translational motors are not supported. May be in the future. </li>
     *
     * <li> For Angular limits, use the btRotationalLimitMotor structure for configuring the limit.
     * This is accessible through btGeneric6DofConstraint.getLimitMotor method,
     * This brings support for limit parameters and motors. </li>
     *
     * <li> Angulars limits have these possible ranges:
     * <table border=1 >
     * <tr>
     * 	<td><b>AXIS</b></td>
     * 	<td><b>MIN ANGLE</b></td>
     * 	<td><b>MAX ANGLE</b></td>
     * </tr><tr>
     * 	<td>X</td>
     * 	<td>-PI</td>
     * 	<td>PI</td>
     * </tr><tr>
     * 	<td>Y</td>
     * 	<td>-PI/2</td>
     * 	<td>PI/2</td>
     * </tr><tr>
     * 	<td>Z</td>
     * 	<td>-PI</td>
     * 	<td>PI</td>
     * </tr>
     * </table>
     * </li>
     * </ul>*/
    class btGeneric6DofConstraint extends btTypedConstraint {
        constructor(rbA: btRigidBody, rbB: btRigidBody, frameInA: btTransform, frameInB: btTransform, useLinearFrameReferenceFrameA: boolean);
        constructor(rbB: btRigidBody, frameInB: btTransform, useLinearFrameReferenceFrameB: boolean);
        setLinearLowerLimit(linearLower: btVector3): void;
        setLinearUpperLimit(linearUpper: btVector3): void;
        setAngularLowerLimit(angularLower: btVector3): void;
        setAngularUpperLimit(angularUpper: btVector3): void;
        getFrameOffsetA(): btTransform;
    }
    /** DOF index used in enableSpring() and setStiffness() means:
     * 0 : translation X
     * 1 : translation Y
     * 2 : translation Z
     * 3 : rotation X (3rd Euler rotational around new position of X axis, range [-PI+epsilon, PI-epsilon] )
     * 4 : rotation Y (2nd Euler rotational around new position of Y axis, range [-PI/2+epsilon, PI/2-epsilon] )
     * 5 : rotation Z (1st Euler rotational around Z axis, range [-PI+epsilon, PI-epsilon] )*/
    class btGeneric6DofSpringConstraint extends btGeneric6DofConstraint {
        constructor(rbA: btRigidBody, rbB: btRigidBody, frameInA: btTransform, frameInB: btTransform, useLinearFrameReferenceFrameA: boolean);
        constructor(rbB: btRigidBody, frameInB: btTransform, useLinearFrameReferenceFrameB: boolean);
        enableSpring(index: number, onOff: boolean): void;
        setStiffness(index: number, stiffness: number): void;
        setDamping(index: number, damping: number): void;
        setEquilibriumPoint(index: number, val: number): void;
        setEquilibriumPoint(index: number): void;
        setEquilibriumPoint(): void;
    }
    /** The btSequentialImpulseConstraintSolver is a fast SIMD implementation of the Projected Gauss Seidel (iterative LCP) method.*/
    class btSequentialImpulseConstraintSolver {
        constructor();
    }
    /** btConeTwistConstraint can be used to simulate ragdoll joints (upper arm, leg etc)*/
    class btConeTwistConstraint extends btTypedConstraint {
        constructor(rbA: btRigidBody, rbB: btRigidBody, rbAFrame: btTransform, rbBFrame: btTransform);
        constructor(rbA: btRigidBody, rbAFrame: btTransform);
        /** setLimit(), a few notes:
         * _softness:
         * 	0->1, recommend ~0.8->1.
         * 	describes % of limits where movement is free.
         * 	beyond this softness %, the limit is gradually enforced until the "hard" (1.0) limit is reached.
         * _biasFactor:
         * 	0->1?, recommend 0.3 +/-0.3 or so.
         * 	strength with which constraint resists zeroth order (angular, not angular velocity) limit violation.
         * __relaxationFactor:
         * 	0->1, recommend to stay near 1.
         * 	the lower the value, the less the constraint will fight velocities which violate the angular limits.*/
        setLimit(limitIndex: number, limitValue: number): void;
        setAngularOnly(angularOnly: boolean): void;
        setDamping(damping: number): void;
        enableMotor(b: boolean): void;
        setMaxMotorImpulse(maxMotorImpulse: number): void;
        setMaxMotorImpulseNormalized(maxMotorImpulse: number): void;
        /** setMotorTarget:
         * q: the desired rotation of bodyA wrt bodyB.
         * note: if q violates the joint limits, the internal target is clamped to avoid conflicting impulses (very bad for stability)
         * note: don't forget to enableMotor()*/
        setMotorTarget(q: btQuaternion): void;
        /** same as above, but q is the desired rotation of frameA wrt frameB in constraint space*/
        setMotorTargetInConstraintSpace(q: btQuaternion): void;
    }
    /** hinge constraint between two rigidbodies each with a pivotpoint that descibes the axis location in local space
     * axis defines the orientation of the hinge axis*/
    class btHingeConstraint extends btTypedConstraint {
        constructor(rbA: btRigidBody, rbB: btRigidBody, pivotInA: btVector3, pivotInB: btVector3, axisInA: btVector3, axisInB: btVector3, useReferenceFrameA?: boolean);
        constructor(rbA: btRigidBody, rbB: btRigidBody, rbAFrame: btTransform, rbBFrame: btTransform, useReferenceFrameA?: boolean);
        constructor(rbA: btRigidBody, rbAFrame: btTransform, useReferenceFrameA?: boolean);
        getHingeAngle(): number;
        setLimit(low: number, high: number, softness: number, biasFactor: number, relaxationFactor?: number): void;
        enableAngularMotor(enableMotor: boolean, targetVelocity: number, maxMotorImpulse: number): void;
        setAngularOnly(angularOnly: boolean): void;
        /** extra motor API, including ability to set a target rotation (as opposed to angular velocity)
         * note: setMotorTarget sets angular velocity under the hood, so you must call it every tick to
         *       maintain a given angular target.*/
        enableMotor(enableMotor: boolean): void;
        setMaxMotorImpulse(maxMotorImpulse: number): void;
        setMotorTarget(targetAngle: number, dt: number): void;
    }
    class btSliderConstraint extends btTypedConstraint {
        constructor(rbA: btRigidBody, rbB: btRigidBody, frameInA: btTransform, frameInB: btTransform, useLinearReferenceFrameA: boolean);
        constructor(rbB: btRigidBody, frameInB: btTransform, useLinearReferenceFrameA: boolean);
        getLinearPos(): number;
        getAngularPos(): number;
        setLowerLinLimit(lowerLimit: number): void;
        setUpperLinLimit(upperLimit: number): void;
        setLowerAngLimit(lowerAngLimit: number): void;
        setUpperAngLimit(upperAngLimit: number): void;
        setPoweredLinMotor(onOff: boolean): void;
        setMaxLinMotorForce(maxLinMotorForce: number): void;
        setTargetLinMotorVelocity(targetLinMotorVelocity: number): void;
    }
    class btFixedConstraint extends btTypedConstraint {
        constructor(rbA: btRigidBody, rbB: btRigidBody, frameInA: btTransform, frameInB: btTransform);
    }
    class btConstraintSolver {
    }
    class btDispatcherInfo {
        get_m_timeStep(): number;
        set_m_timeStep(m_timeStep: number): void;
        m_timeStep: number;
        get_m_stepCount(): number;
        set_m_stepCount(m_stepCount: number): void;
        m_stepCount: number;
        get_m_dispatchFunc(): number;
        set_m_dispatchFunc(m_dispatchFunc: number): void;
        m_dispatchFunc: number;
        get_m_timeOfImpact(): number;
        set_m_timeOfImpact(m_timeOfImpact: number): void;
        m_timeOfImpact: number;
        get_m_useContinuous(): boolean;
        set_m_useContinuous(m_useContinuous: boolean): void;
        m_useContinuous: boolean;
        get_m_enableSatConvex(): boolean;
        set_m_enableSatConvex(m_enableSatConvex: boolean): void;
        m_enableSatConvex: boolean;
        get_m_enableSPU(): boolean;
        set_m_enableSPU(m_enableSPU: boolean): void;
        m_enableSPU: boolean;
        get_m_useEpa(): boolean;
        set_m_useEpa(m_useEpa: boolean): void;
        m_useEpa: boolean;
        get_m_allowedCcdPenetration(): number;
        set_m_allowedCcdPenetration(m_allowedCcdPenetration: number): void;
        m_allowedCcdPenetration: number;
        get_m_useConvexConservativeDistanceUtil(): boolean;
        set_m_useConvexConservativeDistanceUtil(m_useConvexConservativeDistanceUtil: boolean): void;
        m_useConvexConservativeDistanceUtil: boolean;
        get_m_convexConservativeDistanceThreshold(): number;
        set_m_convexConservativeDistanceThreshold(m_convexConservativeDistanceThreshold: number): void;
        m_convexConservativeDistanceThreshold: number;
    }
    /** CollisionWorld is interface and container for the collision detection*/
    class btCollisionWorld {
        getDispatcher(): btDispatcher;
        /** rayTest performs a raycast on all objects in the btCollisionWorld, and calls the resultCallback
         * This allows for several queries: first hit, all hits, any hit, dependent on the value returned by the callback.*/
        rayTest(rayFromWorld: btVector3, rayToWorld: btVector3, resultCallback: RayResultCallback): void;
        getPairCache(): btOverlappingPairCache;
        getDispatchInfo(): btDispatcherInfo;
        addCollisionObject(collisionObject: btCollisionObject, collisionFilterGroup?: number, collisionFilterMask?: number): void;
        removeCollisionObject(collisionObject: btCollisionObject): void;
        getBroadphase(): btBroadphaseInterface;
        /** convexTest performs a swept convex cast on all objects in the btCollisionWorld, and calls the resultCallback
         * This allows for several queries: first hit, all hits, any hit, dependent on the value return by the callback.*/
        convexSweepTest(castShape: btConvexShape, from: btTransform, to: btTransform, resultCallback: ConvexResultCallback, allowedCcdPenetration: number): void;
        /** contactTest performs a discrete collision test between two collision objects and calls the resultCallback if overlap if detected.
         * it reports one or more contact points (including the one with deepest penetration)*/
        contactPairTest(colObjA: btCollisionObject, colObjB: btCollisionObject, resultCallback: ContactResultCallback): void;
        /** contactTest performs a discrete collision test between colObj against all objects in the btCollisionWorld, and calls the resultCallback.
         * it reports one or more contact points for every overlapping object (including the one with deepest penetration)*/
        contactTest(colObj: btCollisionObject, resultCallback: ContactResultCallback): void;
        updateSingleAabb(colObj: btCollisionObject): void;
        setDebugDrawer(debugDrawer: btIDebugDraw): void;
        getDebugDrawer(): btIDebugDraw;
        debugDrawWorld(): void;
        debugDrawObject(worldTransform: btTransform, shape: btCollisionShape, color: btVector3): void;
        getNumCollisionObjects(): number;
        getCollisionObjectArray(): btCollisionObjectArray;
        updateAabbs(): void;
        /** the computeOverlappingPairs is usually already called by performDiscreteCollisionDetection (or stepSimulation)
         * it can be useful to use if you perform ray tests without collision detection/simulation*/
        computeOverlappingPairs(): void;
        setBroadphase(pairCache: btBroadphaseInterface): void;
    }
    class btContactSolverInfo {
        get_m_splitImpulse(): boolean;
        set_m_splitImpulse(m_splitImpulse: boolean): void;
        m_splitImpulse: boolean;
        get_m_splitImpulsePenetrationThreshold(): number;
        set_m_splitImpulsePenetrationThreshold(m_splitImpulsePenetrationThreshold: number): void;
        m_splitImpulsePenetrationThreshold: number;
        get_m_numIterations(): number;
        set_m_numIterations(m_numIterations: number): void;
        m_numIterations: number;
    }
    /** The btDynamicsWorld is the interface class for several dynamics implementation, basic, discrete, parallel, and continuous etc.*/
    class btDynamicsWorld extends btCollisionWorld {
        addAction(action: btActionInterface): void;
        removeAction(action: btActionInterface): void;
        getSolverInfo(): btContactSolverInfo;
        setInternalTickCallback(cb: unknown, worldUserInfo?: unknown, isPreTick?: boolean): void;
    }
    /** btDiscreteDynamicsWorld provides discrete rigid body simulation
     * those classes replace the obsolete CcdPhysicsEnvironment/CcdPhysicsController*/
    class btDiscreteDynamicsWorld extends btDynamicsWorld {
        constructor(dispatcher: btDispatcher, pairCache: btBroadphaseInterface, constraintSolver: btConstraintSolver, collisionConfiguration: btCollisionConfiguration);
        setGravity(gravity: btVector3): void;
        getGravity(): btVector3;
        addRigidBody(body: btRigidBody): void;
        addRigidBody(body: btRigidBody, group: number, mask: number): void;
        removeRigidBody(body: btRigidBody): void;
        addConstraint(constraint: btTypedConstraint, disableCollisionsBetweenLinkedBodies?: boolean): void;
        removeConstraint(constraint: btTypedConstraint): void;
        getNumConstraints(): number;
        getConstraint(index: number): btTypedConstraint;
        getCollisionWorld(): btCollisionWorld;
        /** apply gravity, call this once per timestep*/
        applyGravity(): void;
        /** the forces on each rigidbody is accumulating together with gravity. clear this after each timestep.*/
        clearForces(): void;
        setNumTasks(numTasks: number): void;
        synchronizeMotionStates(): void;
        setSynchronizeAllMotionStates(synchronizeAll: boolean): void;
        getSynchronizeAllMotionStates(): boolean;
        getLatencyMotionStateInterpolation(): boolean;
        /** obsolete, use addAction instead*/
        addVehicle(vehicle: btRaycastVehicle): void;
        /** obsolete, use removeAction instead*/
        removeVehicle(vehicle: btRaycastVehicle): void;
        /** obsolete, use updateActions instead*/
        updateVehicles(timeStep: number): void;
        /** if maxSubSteps > 0, it will interpolate motion between fixedTimeStep's*/
        stepSimulation(timeStep: number, maxSubSteps?: number, fixedTimeStep?: number): number;
        /** XXX EMSCRIPTEN: Contact callback support*/
        setContactAddedCallback(funcpointer: number): void;
        setContactProcessedCallback(funcpointer: number): void;
        setContactDestroyedCallback(funcpointer: number): void;
    }
    class btVehicleTuning {
        constructor();
        get_m_suspensionStiffness(): number;
        set_m_suspensionStiffness(m_suspensionStiffness: number): void;
        m_suspensionStiffness: number;
        get_m_suspensionCompression(): number;
        set_m_suspensionCompression(m_suspensionCompression: number): void;
        m_suspensionCompression: number;
        get_m_suspensionDamping(): number;
        set_m_suspensionDamping(m_suspensionDamping: number): void;
        m_suspensionDamping: number;
        get_m_maxSuspensionTravelCm(): number;
        set_m_maxSuspensionTravelCm(m_maxSuspensionTravelCm: number): void;
        m_maxSuspensionTravelCm: number;
        get_m_frictionSlip(): number;
        set_m_frictionSlip(m_frictionSlip: number): void;
        m_frictionSlip: number;
        get_m_maxSuspensionForce(): number;
        set_m_maxSuspensionForce(m_maxSuspensionForce: number): void;
        m_maxSuspensionForce: number;
    }
    class btVehicleRaycasterResult {
        get_m_hitPointInWorld(): btVector3;
        set_m_hitPointInWorld(m_hitPointInWorld: btVector3): void;
        m_hitPointInWorld: btVector3;
        get_m_hitNormalInWorld(): btVector3;
        set_m_hitNormalInWorld(m_hitNormalInWorld: btVector3): void;
        m_hitNormalInWorld: btVector3;
        get_m_distFraction(): number;
        set_m_distFraction(m_distFraction: number): void;
        m_distFraction: number;
    }
    /** btVehicleRaycaster is provides interface for between vehicle simulation and raycasting*/
    class btVehicleRaycaster {
        castRay(from: btVector3, to: btVector3, result: btVehicleRaycasterResult): void;
    }
    class btDefaultVehicleRaycaster extends btVehicleRaycaster {
        constructor(world: btDynamicsWorld);
    }
    class RaycastInfo {
        get_m_contactNormalWS(): btVector3;
        set_m_contactNormalWS(m_contactNormalWS: btVector3): void;
        /** contactnormal*/
        m_contactNormalWS: btVector3;
        get_m_contactPointWS(): btVector3;
        set_m_contactPointWS(m_contactPointWS: btVector3): void;
        /** raycast hitpoint*/
        m_contactPointWS: btVector3;
        get_m_suspensionLength(): number;
        set_m_suspensionLength(m_suspensionLength: number): void;
        m_suspensionLength: number;
        get_m_hardPointWS(): btVector3;
        set_m_hardPointWS(m_hardPointWS: btVector3): void;
        /** raycast starting point*/
        m_hardPointWS: btVector3;
        get_m_wheelDirectionWS(): btVector3;
        set_m_wheelDirectionWS(m_wheelDirectionWS: btVector3): void;
        /** direction in worldspace*/
        m_wheelDirectionWS: btVector3;
        get_m_wheelAxleWS(): btVector3;
        set_m_wheelAxleWS(m_wheelAxleWS: btVector3): void;
        /** axle in worldspace*/
        m_wheelAxleWS: btVector3;
        get_m_isInContact(): boolean;
        set_m_isInContact(m_isInContact: boolean): void;
        m_isInContact: boolean;
        get_m_groundObject(): any;
        set_m_groundObject(m_groundObject: any): void;
        /** could be general void* ptr*/
        m_groundObject: any;
    }
    class btWheelInfoConstructionInfo {
        get_m_chassisConnectionCS(): btVector3;
        set_m_chassisConnectionCS(m_chassisConnectionCS: btVector3): void;
        m_chassisConnectionCS: btVector3;
        get_m_wheelDirectionCS(): btVector3;
        set_m_wheelDirectionCS(m_wheelDirectionCS: btVector3): void;
        m_wheelDirectionCS: btVector3;
        get_m_wheelAxleCS(): btVector3;
        set_m_wheelAxleCS(m_wheelAxleCS: btVector3): void;
        m_wheelAxleCS: btVector3;
        get_m_suspensionRestLength(): number;
        set_m_suspensionRestLength(m_suspensionRestLength: number): void;
        m_suspensionRestLength: number;
        get_m_maxSuspensionTravelCm(): number;
        set_m_maxSuspensionTravelCm(m_maxSuspensionTravelCm: number): void;
        m_maxSuspensionTravelCm: number;
        get_m_wheelRadius(): number;
        set_m_wheelRadius(m_wheelRadius: number): void;
        m_wheelRadius: number;
        get_m_suspensionStiffness(): number;
        set_m_suspensionStiffness(m_suspensionStiffness: number): void;
        m_suspensionStiffness: number;
        get_m_wheelsDampingCompression(): number;
        set_m_wheelsDampingCompression(m_wheelsDampingCompression: number): void;
        m_wheelsDampingCompression: number;
        get_m_wheelsDampingRelaxation(): number;
        set_m_wheelsDampingRelaxation(m_wheelsDampingRelaxation: number): void;
        m_wheelsDampingRelaxation: number;
        get_m_frictionSlip(): number;
        set_m_frictionSlip(m_frictionSlip: number): void;
        m_frictionSlip: number;
        get_m_maxSuspensionForce(): number;
        set_m_maxSuspensionForce(m_maxSuspensionForce: number): void;
        m_maxSuspensionForce: number;
        get_m_bIsFrontWheel(): boolean;
        set_m_bIsFrontWheel(m_bIsFrontWheel: boolean): void;
        m_bIsFrontWheel: boolean;
    }
    /** btWheelInfo contains information per wheel about friction and suspension.*/
    class btWheelInfo {
        get_m_suspensionStiffness(): number;
        set_m_suspensionStiffness(m_suspensionStiffness: number): void;
        /** const*/
        m_suspensionStiffness: number;
        get_m_frictionSlip(): number;
        set_m_frictionSlip(m_frictionSlip: number): void;
        m_frictionSlip: number;
        get_m_engineForce(): number;
        set_m_engineForce(m_engineForce: number): void;
        m_engineForce: number;
        get_m_rollInfluence(): number;
        set_m_rollInfluence(m_rollInfluence: number): void;
        m_rollInfluence: number;
        get_m_suspensionRestLength1(): number;
        set_m_suspensionRestLength1(m_suspensionRestLength1: number): void;
        /** const*/
        m_suspensionRestLength1: number;
        get_m_wheelsRadius(): number;
        set_m_wheelsRadius(m_wheelsRadius: number): void;
        /** const*/
        m_wheelsRadius: number;
        get_m_wheelsDampingCompression(): number;
        set_m_wheelsDampingCompression(m_wheelsDampingCompression: number): void;
        /** const*/
        m_wheelsDampingCompression: number;
        get_m_wheelsDampingRelaxation(): number;
        set_m_wheelsDampingRelaxation(m_wheelsDampingRelaxation: number): void;
        /** const*/
        m_wheelsDampingRelaxation: number;
        get_m_steering(): number;
        set_m_steering(m_steering: number): void;
        m_steering: number;
        get_m_maxSuspensionForce(): number;
        set_m_maxSuspensionForce(m_maxSuspensionForce: number): void;
        m_maxSuspensionForce: number;
        get_m_maxSuspensionTravelCm(): number;
        set_m_maxSuspensionTravelCm(m_maxSuspensionTravelCm: number): void;
        m_maxSuspensionTravelCm: number;
        get_m_wheelsSuspensionForce(): number;
        set_m_wheelsSuspensionForce(m_wheelsSuspensionForce: number): void;
        /** calculated by suspension*/
        m_wheelsSuspensionForce: number;
        get_m_bIsFrontWheel(): boolean;
        set_m_bIsFrontWheel(m_bIsFrontWheel: boolean): void;
        m_bIsFrontWheel: boolean;
        get_m_raycastInfo(): RaycastInfo;
        set_m_raycastInfo(m_raycastInfo: RaycastInfo): void;
        m_raycastInfo: RaycastInfo;
        get_m_chassisConnectionPointCS(): btVector3;
        set_m_chassisConnectionPointCS(m_chassisConnectionPointCS: btVector3): void;
        /** const*/
        m_chassisConnectionPointCS: btVector3;
        constructor(ci: btWheelInfoConstructionInfo);
        getSuspensionRestLength(): number;
        updateWheel(chassis: btRigidBody, raycastInfo: RaycastInfo): void;
        get_m_worldTransform(): btTransform;
        set_m_worldTransform(m_worldTransform: btTransform): void;
        m_worldTransform: btTransform;
        get_m_wheelDirectionCS(): btVector3;
        set_m_wheelDirectionCS(m_wheelDirectionCS: btVector3): void;
        /** const*/
        m_wheelDirectionCS: btVector3;
        get_m_wheelAxleCS(): btVector3;
        set_m_wheelAxleCS(m_wheelAxleCS: btVector3): void;
        /** const or modified by steering*/
        m_wheelAxleCS: btVector3;
        get_m_rotation(): number;
        set_m_rotation(m_rotation: number): void;
        m_rotation: number;
        get_m_deltaRotation(): number;
        set_m_deltaRotation(m_deltaRotation: number): void;
        m_deltaRotation: number;
        get_m_brake(): number;
        set_m_brake(m_brake: number): void;
        m_brake: number;
        get_m_clippedInvContactDotSuspension(): number;
        set_m_clippedInvContactDotSuspension(m_clippedInvContactDotSuspension: number): void;
        m_clippedInvContactDotSuspension: number;
        get_m_suspensionRelativeVelocity(): number;
        set_m_suspensionRelativeVelocity(m_suspensionRelativeVelocity: number): void;
        m_suspensionRelativeVelocity: number;
        get_m_skidInfo(): number;
        set_m_skidInfo(m_skidInfo: number): void;
        m_skidInfo: number;
    }
    /** Basic interface to allow actions such as vehicles and characters to be updated inside a btDynamicsWorld*/
    class btActionInterface {
        updateAction(collisionWorld: btCollisionWorld, deltaTimeStep: number): void;
    }
    /** btKinematicCharacterController is an object that supports a sliding motion in a world.
     * It uses a ghost object and convex sweep test to test for upcoming collisions. This is combined with discrete collision detection to recover from penetrations.
     * Interaction between btKinematicCharacterController and dynamic rigid bodies needs to be explicity implemented by the user.*/
    class btKinematicCharacterController extends btActionInterface {
        constructor(ghostObject: btPairCachingGhostObject, convexShape: btConvexShape, stepHeight: number, upAxis?: number);
        setUpAxis(axis: number): void;
        /** This should probably be called setPositionIncrementPerSimulatorStep.
         * This is neither a direction nor a velocity, but the amount to
         * increment the position each simulation iteration, regardless
         * of dt.
         * This call will reset any velocity set by setVelocityForTimeInterval().*/
        setWalkDirection(walkDirection: btVector3): void;
        /** Caller provides a velocity with which the character should move for
         * the given time period.  After the time period, velocity is reset
         * to zero.
         * This call will reset any walk direction set by setWalkDirection().
         * Negative time intervals will result in no motion.*/
        setVelocityForTimeInterval(velocity: btVector3, timeInterval: number): void;
        warp(origin: btVector3): void;
        preStep(collisionWorld: btCollisionWorld): void;
        playerStep(collisionWorld: btCollisionWorld, dt: number): void;
        setFallSpeed(fallSpeed: number): void;
        setJumpSpeed(jumpSpeed: number): void;
        setMaxJumpHeight(maxJumpHeight: number): void;
        canJump(): boolean;
        jump(): void;
        setGravity(gravity: number): void;
        getGravity(): number;
        /** The max slope determines the maximum angle that the controller can walk up.
         * The slope angle is measured in radians.*/
        setMaxSlope(slopeRadians: number): void;
        getMaxSlope(): number;
        getGhostObject(): btPairCachingGhostObject;
        setUseGhostSweepTest(useGhostObjectSweepTest: boolean): void;
        onGround(): boolean;
        setUpInterpolate(value: boolean): void;
    }
    /** rayCast vehicle, very special constraint that turn a rigidbody into a vehicle.*/
    class btRaycastVehicle extends btActionInterface {
        constructor(tuning: btVehicleTuning, chassis: btRigidBody, raycaster: btVehicleRaycaster);
        applyEngineForce(force: number, wheel: number): void;
        setSteeringValue(steering: number, wheel: number): void;
        getWheelTransformWS(wheelIndex: number): btTransform;
        updateWheelTransform(wheelIndex: number, interpolatedTransform: boolean): void;
        addWheel(connectionPointCS0: btVector3, wheelDirectionCS0: btVector3, wheelAxleCS: btVector3, suspensionRestLength: number, wheelRadius: number, tuning: btVehicleTuning, isFrontWheel: boolean): btWheelInfo;
        getNumWheels(): number;
        getRigidBody(): btRigidBody;
        getWheelInfo(index: number): btWheelInfo;
        setBrake(brake: number, wheelIndex: number): void;
        setCoordinateSystem(rightIndex: number, upIndex: number, forwardIndex: number): void;
        /** Velocity of vehicle (positive if velocity vector has same direction as foward vector)*/
        getCurrentSpeedKmHour(): number;
        getChassisWorldTransform(): btTransform;
        rayCast(wheel: btWheelInfo): number;
        updateVehicle(step: number): void;
        resetSuspension(): void;
        getSteeringValue(wheel: number): number;
        updateWheelTransformsWS(wheel: btWheelInfo, interpolatedTransform?: boolean): void;
        setPitchControl(pitch: number): void;
        updateSuspension(deltaTime: number): void;
        updateFriction(timeStep: number): void;
        getRightAxis(): number;
        getUpAxis(): number;
        getForwardAxis(): number;
        /** Worldspace forward vector*/
        getForwardVector(): btVector3;
        /** backwards compatibility*/
        getUserConstraintType(): number;
        setUserConstraintType(userConstraintType: number): void;
        setUserConstraintId(uid: number): void;
        getUserConstraintId(): number;
    }
    /** The btGhostObject can keep track of all objects that are overlapping
     * By default, this overlap is based on the AABB
     * This is useful for creating a character controller, collision sensors/triggers, explosions etc.
     * We plan on adding rayTest and other queries for the btGhostObject*/
    class btGhostObject extends btCollisionObject {
        constructor();
        getNumOverlappingObjects(): number;
        getOverlappingObject(index: number): btCollisionObject;
    }
    class btPairCachingGhostObject extends btGhostObject {
        constructor();
    }
    /** The btGhostPairCallback interfaces and forwards adding and removal of overlapping pairs from the btBroadphaseInterface to btGhostObject.*/
    class btGhostPairCallback {
        constructor();
    }
    /** btSoftBodyWorldInfo*/
    class btSoftBodyWorldInfo {
        constructor();
        get_air_density(): number;
        set_air_density(air_density: number): void;
        air_density: number;
        get_water_density(): number;
        set_water_density(water_density: number): void;
        water_density: number;
        get_water_offset(): number;
        set_water_offset(water_offset: number): void;
        water_offset: number;
        get_m_maxDisplacement(): number;
        set_m_maxDisplacement(m_maxDisplacement: number): void;
        m_maxDisplacement: number;
        get_water_normal(): btVector3;
        set_water_normal(water_normal: btVector3): void;
        water_normal: btVector3;
        get_m_broadphase(): btBroadphaseInterface;
        set_m_broadphase(m_broadphase: btBroadphaseInterface): void;
        m_broadphase: btBroadphaseInterface;
        get_m_dispatcher(): btDispatcher;
        set_m_dispatcher(m_dispatcher: btDispatcher): void;
        m_dispatcher: btDispatcher;
        get_m_gravity(): btVector3;
        set_m_gravity(m_gravity: btVector3): void;
        m_gravity: btVector3;
    }
    /** Face*/
    class Face {
        get_m_n(): ReadonlyArray<Node>;
        set_m_n(m_n: ReadonlyArray<Node>): void;
        /** Node pointers*/
        m_n: ReadonlyArray<Node>;
        get_m_normal(): btVector3;
        set_m_normal(m_normal: btVector3): void;
        /** Normal*/
        m_normal: btVector3;
        get_m_ra(): number;
        set_m_ra(m_ra: number): void;
        /** Rest area*/
        m_ra: number;
    }
    class tFaceArray {
        size(): number;
        at(n: number): Face;
    }
    /** Node*/
    class Node {
        get_m_x(): btVector3;
        set_m_x(m_x: btVector3): void;
        /** Position*/
        m_x: btVector3;
        get_m_q(): btVector3;
        set_m_q(m_q: btVector3): void;
        /** Previous step position*/
        m_q: btVector3;
        get_m_v(): btVector3;
        set_m_v(m_v: btVector3): void;
        /** Velocity*/
        m_v: btVector3;
        get_m_f(): btVector3;
        set_m_f(m_f: btVector3): void;
        /** Force accumulator*/
        m_f: btVector3;
        get_m_n(): btVector3;
        set_m_n(m_n: btVector3): void;
        /** Normal*/
        m_n: btVector3;
        get_m_im(): number;
        set_m_im(m_im: number): void;
        /** 1/mass*/
        m_im: number;
        get_m_area(): number;
        set_m_area(m_area: number): void;
        /** Area*/
        m_area: number;
    }
    class tNodeArray {
        size(): number;
        at(n: number): Node;
    }
    /** Material*/
    class Material {
        get_m_kLST(): number;
        set_m_kLST(m_kLST: number): void;
        /** Linear stiffness coefficient [0,1]*/
        m_kLST: number;
        get_m_kAST(): number;
        set_m_kAST(m_kAST: number): void;
        /** Area/Angular stiffness coefficient [0,1]*/
        m_kAST: number;
        get_m_kVST(): number;
        set_m_kVST(m_kVST: number): void;
        /** Volume stiffness coefficient [0,1]*/
        m_kVST: number;
        get_m_flags(): number;
        set_m_flags(m_flags: number): void;
        /** Flags*/
        m_flags: number;
    }
    class tMaterialArray {
        size(): number;
        at(n: number): Material;
    }
    /** Anchor*/
    class Anchor {
        get_m_node(): Node;
        set_m_node(m_node: Node): void;
        /** Node pointer*/
        m_node: Node;
        get_m_local(): btVector3;
        set_m_local(m_local: btVector3): void;
        /** Anchor position in body space*/
        m_local: btVector3;
        get_m_body(): btRigidBody;
        set_m_body(m_body: btRigidBody): void;
        /** Body*/
        m_body: btRigidBody;
        get_m_influence(): number;
        set_m_influence(m_influence: number): void;
        m_influence: number;
        get_m_c0(): btMatrix3x3;
        set_m_c0(m_c0: btMatrix3x3): void;
        /** Impulse matrix*/
        m_c0: btMatrix3x3;
        get_m_c1(): btVector3;
        set_m_c1(m_c1: btVector3): void;
        /** Relative anchor*/
        m_c1: btVector3;
        get_m_c2(): number;
        set_m_c2(m_c2: number): void;
        /** ima*dt*/
        m_c2: number;
    }
    class tAnchorArray {
        size(): number;
        at(n: number): Anchor;
        clear(): void;
        push_back(val: Anchor): void;
        pop_back(): void;
    }
    /** Config*/
    class Config {
        get_kVCF(): number;
        set_kVCF(kVCF: number): void;
        /** Velocities correction factor (Baumgarte)*/
        kVCF: number;
        get_kDP(): number;
        set_kDP(kDP: number): void;
        /** Damping coefficient [0,1]*/
        kDP: number;
        get_kDG(): number;
        set_kDG(kDG: number): void;
        /** Drag coefficient [0,+inf]*/
        kDG: number;
        get_kLF(): number;
        set_kLF(kLF: number): void;
        /** Lift coefficient [0,+inf]*/
        kLF: number;
        get_kPR(): number;
        set_kPR(kPR: number): void;
        /** Pressure coefficient [-inf,+inf]*/
        kPR: number;
        get_kVC(): number;
        set_kVC(kVC: number): void;
        /** Volume conversation coefficient [0,+inf]*/
        kVC: number;
        get_kDF(): number;
        set_kDF(kDF: number): void;
        /** Dynamic friction coefficient [0,1]*/
        kDF: number;
        get_kMT(): number;
        set_kMT(kMT: number): void;
        /** Pose matching coefficient [0,1]*/
        kMT: number;
        get_kCHR(): number;
        set_kCHR(kCHR: number): void;
        /** Rigid contacts hardness [0,1]*/
        kCHR: number;
        get_kKHR(): number;
        set_kKHR(kKHR: number): void;
        /** Kinetic contacts hardness [0,1]*/
        kKHR: number;
        get_kSHR(): number;
        set_kSHR(kSHR: number): void;
        /** Soft contacts hardness [0,1]*/
        kSHR: number;
        get_kAHR(): number;
        set_kAHR(kAHR: number): void;
        /** Anchors hardness [0,1]*/
        kAHR: number;
        get_kSRHR_CL(): number;
        set_kSRHR_CL(kSRHR_CL: number): void;
        /** Soft vs rigid hardness [0,1] (cluster only)*/
        kSRHR_CL: number;
        get_kSKHR_CL(): number;
        set_kSKHR_CL(kSKHR_CL: number): void;
        /** Soft vs kinetic hardness [0,1] (cluster only)*/
        kSKHR_CL: number;
        get_kSSHR_CL(): number;
        set_kSSHR_CL(kSSHR_CL: number): void;
        /** Soft vs soft hardness [0,1] (cluster only)*/
        kSSHR_CL: number;
        get_kSR_SPLT_CL(): number;
        set_kSR_SPLT_CL(kSR_SPLT_CL: number): void;
        /** Soft vs rigid impulse split [0,1] (cluster only)*/
        kSR_SPLT_CL: number;
        get_kSK_SPLT_CL(): number;
        set_kSK_SPLT_CL(kSK_SPLT_CL: number): void;
        /** Soft vs rigid impulse split [0,1] (cluster only)*/
        kSK_SPLT_CL: number;
        get_kSS_SPLT_CL(): number;
        set_kSS_SPLT_CL(kSS_SPLT_CL: number): void;
        /** Soft vs rigid impulse split [0,1] (cluster only)*/
        kSS_SPLT_CL: number;
        get_maxvolume(): number;
        set_maxvolume(maxvolume: number): void;
        /** Maximum volume ratio for pose*/
        maxvolume: number;
        get_timescale(): number;
        set_timescale(timescale: number): void;
        /** Time scale*/
        timescale: number;
        get_viterations(): number;
        set_viterations(viterations: number): void;
        /** Velocities solver iterations*/
        viterations: number;
        get_piterations(): number;
        set_piterations(piterations: number): void;
        /** Positions solver iterations*/
        piterations: number;
        get_diterations(): number;
        set_diterations(diterations: number): void;
        /** Drift solver iterations*/
        diterations: number;
        get_citerations(): number;
        set_citerations(citerations: number): void;
        /** Cluster solver iterations*/
        citerations: number;
        get_collisions(): number;
        set_collisions(collisions: number): void;
        /** Collisions flags*/
        collisions: number;
    }
    /** The btSoftBody is an class to simulate cloth and volumetric soft bodies.
     * There is two-way interaction between btSoftBody and btRigidBody/btCollisionObject.*/
    class btSoftBody extends btCollisionObject {
        constructor(worldInfo: btSoftBodyWorldInfo, node_count: number, x: btVector3, m: ReadonlyArray<number>);
        get_m_cfg(): Config;
        set_m_cfg(m_cfg: Config): void;
        /** Configuration*/
        m_cfg: Config;
        get_m_nodes(): tNodeArray;
        set_m_nodes(m_nodes: tNodeArray): void;
        /** Nodes*/
        m_nodes: tNodeArray;
        get_m_faces(): tFaceArray;
        set_m_faces(m_faces: tFaceArray): void;
        /** Faces*/
        m_faces: tFaceArray;
        get_m_materials(): tMaterialArray;
        set_m_materials(m_materials: tMaterialArray): void;
        /** Materials*/
        m_materials: tMaterialArray;
        get_m_anchors(): tAnchorArray;
        set_m_anchors(m_anchors: tAnchorArray): void;
        /** Anchors*/
        m_anchors: tAnchorArray;
        checkLink(node0: number, node1: number): boolean;
        /** Check for existring face*/
        checkFace(node0: number, node1: number, node2: number): boolean;
        /** Append material*/
        appendMaterial(): Material;
        /** Append node*/
        appendNode(x: btVector3, m: number): void;
        /** Append link*/
        appendLink(node0: number, node1: number, mat: Material, bcheckexist: boolean): void;
        /** Append face*/
        appendFace(node0: number, node1: number, node2: number, mat: Material): void;
        appendTetra(node0: number, node1: number, node2: number, node3: number, mat: Material): void;
        /** Append anchor*/
        appendAnchor(node: number, body: btRigidBody, disableCollisionBetweenLinkedBodies: boolean, influence: number): void;
        /** Add force (or gravity) to a node of the body*/
        addForce(force: btVector3): void;
        /** Add force (or gravity) to a node of the body*/
        addForce(force: btVector3, node: number): void;
        /** Add aero force to a node of the body*/
        addAeroForceToNode(windVelocity: btVector3, nodeIndex: number): void;
        /** Get total mass*/
        getTotalMass(): number;
        /** Set total mass (weighted by previous masses)*/
        setTotalMass(mass: number, fromfaces: boolean): void;
        /** Set mass*/
        setMass(node: number, mass: number): void;
        /** Transform*/
        transform(trs: btTransform): void;
        /** Translate*/
        translate(trs: btVector3): void;
        /** Rotate*/
        rotate(rot: btQuaternion): void;
        /** Scale*/
        scale(scl: btVector3): void;
        /** Generate clusters (K-mean)
         * generateClusters with k=0 will create a convex cluster for each tetrahedron or triangle
         * otherwise an approximation will be used (better performance)*/
        generateClusters(k: number, maxiterations?: number): number;
        /** Generate bending constraints based on distance in the adjency graph*/
        generateBendingConstraints(distance: number, mat: Material): number;
        /** Cast*/
        upcast(colObj: btCollisionObject): btSoftBody;
        /** Get link resting lengths scale*/
        getRestLengthScale(): number;
        /** Scale resting length of all springs*/
        setRestLengthScale(restLength: number): void;
    }
    /** btSoftBodyRigidBodyCollisionConfiguration add softbody interaction on top of btDefaultCollisionConfiguration*/
    class btSoftBodyRigidBodyCollisionConfiguration extends btDefaultCollisionConfiguration {
        constructor(info?: btDefaultCollisionConstructionInfo);
    }
    class btSoftBodySolver {
    }
    class btDefaultSoftBodySolver extends btSoftBodySolver {
        constructor();
    }
    class btSoftBodyArray {
        size(): number;
        at(n: number): btSoftBody;
    }
    /** btDiscreteDynamicsWorld provides discrete rigid body simulation
     * those classes replace the obsolete CcdPhysicsEnvironment/CcdPhysicsController*/
    class btSoftRigidDynamicsWorld extends btDiscreteDynamicsWorld {
        constructor(dispatcher: btDispatcher, pairCache: btBroadphaseInterface, constraintSolver: btConstraintSolver, collisionConfiguration: btCollisionConfiguration, softBodySolver: btSoftBodySolver);
        addSoftBody(body: btSoftBody, collisionFilterGroup: number, collisionFilterMask: number): void;
        removeSoftBody(body: btSoftBody): void;
        /** removeCollisionObject will first check if it is a rigid body, if so call removeRigidBody otherwise call btDiscreteDynamicsWorld::removeCollisionObject*/
        removeCollisionObject(collisionObject: btCollisionObject): void;
        getWorldInfo(): btSoftBodyWorldInfo;
        getSoftBodyArray(): btSoftBodyArray;
    }
    class btSoftBodyHelpers {
        constructor();
        /** Create a rope*/
        CreateRope(worldInfo: btSoftBodyWorldInfo, from: btVector3, to: btVector3, res: number, fixeds: number): btSoftBody;
        /** Create a patch*/
        CreatePatch(worldInfo: btSoftBodyWorldInfo, corner00: btVector3, corner10: btVector3, corner01: btVector3, corner11: btVector3, resx: number, resy: number, fixeds: number, gendiags: boolean): btSoftBody;
        /** Create a patch with UV Texture Coordinates*/
        CreatePatchUV(worldInfo: btSoftBodyWorldInfo, corner00: btVector3, corner10: btVector3, corner01: btVector3, corner11: btVector3, resx: number, resy: number, fixeds: number, gendiags: boolean, tex_coords: ReadonlyArray<number>): btSoftBody;
        /** Create an ellipsoid*/
        CreateEllipsoid(worldInfo: btSoftBodyWorldInfo, center: btVector3, radius: btVector3, res: number): btSoftBody;
        /** Create from trimesh*/
        CreateFromTriMesh(worldInfo: btSoftBodyWorldInfo, vertices: ReadonlyArray<number>, triangles: ReadonlyArray<number>, ntriangles: number, randomizeConstraints: boolean): btSoftBody;
        /** Create from convex-hull*/
        CreateFromConvexHull(worldInfo: btSoftBodyWorldInfo, vertices: btVector3, nvertices: number, randomizeConstraints: boolean): btSoftBody;
    }
}