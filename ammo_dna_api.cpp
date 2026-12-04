// ammo_dna_api.cpp — Bullet DNA / BVH 序列化的 C API（供 wasm JS 侧调用）
//
// 设计原则：
//  - 只负责「指针/字节」层面，不分配 JS 侧对象；所有返回值都是 wasm 指针。
//  - writer 的 buffer 归 writer 所有，destroy 时释放；JS 侧必须先把字节拷走。
//  - reader 拥有反序列化出来的 shape/body，destroy 时 deleteAllData()。
//  - BVH 的 buffer 必须 16 字节对齐，由调用方分配并保持存活。

#include <stdint.h>
#include <string.h>
#include <vector>

#include "btBulletDynamicsCommon.h"
#include "BulletDynamics/ConstraintSolver/btTypedConstraint.h"
#include "BulletCollision/CollisionShapes/btBvhTriangleMeshShape.h"
#include "BulletCollision/CollisionShapes/btOptimizedBvh.h"
#include "LinearMath/btSerializer.h"
#include "BulletWorldImporter/btBulletWorldImporter.h"

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#define AMMO_DNA_EXPORT extern "C" EMSCRIPTEN_KEEPALIVE
#else
#define AMMO_DNA_EXPORT extern "C"
#endif

struct AmmoDnaWriter {
    btDefaultSerializer* ser = nullptr;
};

struct AmmoDnaReader {
    btBulletWorldImporter* imp = nullptr;
    // 非空时，load 会把 body/constraint 直接挂到这个 world
    btDynamicsWorld* world = nullptr;
    // loadFileFromMemory() 可能就地做 endian 转换，因此必须持有可写副本
    std::vector<char> data;
};

/* ------------------------------------------------------------------ */
/* writer                                                              */
/* ------------------------------------------------------------------ */

AMMO_DNA_EXPORT void* ammo_dna_writer_create() {
    AmmoDnaWriter* w = new AmmoDnaWriter();
    w->ser = new btDefaultSerializer();
    return w;
}

AMMO_DNA_EXPORT void ammo_dna_writer_start(void* handle) {
    ((AmmoDnaWriter*)handle)->ser->startSerialization();
}

AMMO_DNA_EXPORT void ammo_dna_writer_write_shape(void* handle, void* shape) {
    AmmoDnaWriter* w = (AmmoDnaWriter*)handle;
    ((btCollisionShape*)shape)->serializeSingleShape(w->ser);
}

// body 的 m_collisionShape 只写指针，所以必须先把 shape 写进同一个 serializer
AMMO_DNA_EXPORT void ammo_dna_writer_write_body(void* handle, void* body) {
    AmmoDnaWriter* w = (AmmoDnaWriter*)handle;
    btRigidBody* rb = (btRigidBody*)body;
    if (rb->getCollisionShape()) {
        rb->getCollisionShape()->serializeSingleShape(w->ser);
    }
    rb->serializeSingleObject(w->ser);
}

// compound 的 serialize 会递归写出未序列化的 child
AMMO_DNA_EXPORT void ammo_dna_writer_write_compound(void* handle, void* shape) {
    AmmoDnaWriter* w = (AmmoDnaWriter*)handle;
    ((btCollisionShape*)shape)->serializeSingleShape(w->ser);
}

// flags: bit0 = 同时写 constraints（body 必须先写，constraint 用 rbA/rbB 引用它们）
AMMO_DNA_EXPORT void ammo_dna_writer_write_scene(void* handle, void* world, int flags) {
    AmmoDnaWriter* w = (AmmoDnaWriter*)handle;
    btDynamicsWorld* dw = (btDynamicsWorld*)world;
    for (int i = 0; i < dw->getNumCollisionObjects(); ++i) {
        btCollisionObject* obj = dw->getCollisionObjectArray()[i];
        if (obj->getCollisionShape()) {
            obj->getCollisionShape()->serializeSingleShape(w->ser);
        }
        obj->serializeSingleObject(w->ser);
    }
    if (flags & 1) {
        // btTypedConstraint 没有 serializeSingleObject，手动写 chunk
        for (int i = 0; i < dw->getNumConstraints(); ++i) {
            btTypedConstraint* c = dw->getConstraint(i);
            int len = c->calculateSerializeBufferSize();
            btChunk* chunk = w->ser->allocate(len, 1);
            const char* type = c->serialize(chunk->m_oldPtr, w->ser);
            w->ser->finalizeChunk(chunk, type, BT_CONSTRAINT_CODE, (void*)c);
        }
    }
}

AMMO_DNA_EXPORT int ammo_dna_writer_finish(void* handle) {
    ((AmmoDnaWriter*)handle)->ser->finishSerialization();
    return 1;
}

AMMO_DNA_EXPORT void* ammo_dna_writer_buffer(void* handle) {
    // btDefaultSerializer 返回 const unsigned char*，这里只读暴露给 JS
    return const_cast<unsigned char*>(((AmmoDnaWriter*)handle)->ser->getBufferPointer());
}

AMMO_DNA_EXPORT int ammo_dna_writer_size(void* handle) {
    return ((AmmoDnaWriter*)handle)->ser->getCurrentBufferSize();
}

AMMO_DNA_EXPORT void ammo_dna_writer_destroy(void* handle) {
    AmmoDnaWriter* w = (AmmoDnaWriter*)handle;
    if (w) {
        delete w->ser;
        delete w;
    }
}

/* ------------------------------------------------------------------ */
/* reader                                                              */
/* ------------------------------------------------------------------ */

AMMO_DNA_EXPORT void* ammo_dna_reader_create() {
    return new AmmoDnaReader();
}

// 读回时把 body / constraint 直接加入这个 world
AMMO_DNA_EXPORT void* ammo_dna_reader_create_with_world(void* world) {
    AmmoDnaReader* r = new AmmoDnaReader();
    r->world = (btDynamicsWorld*)world;
    return r;
}

AMMO_DNA_EXPORT int ammo_dna_reader_load(void* handle, void* data, int len) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    if (r->imp) {
        r->imp->deleteAllData();
        delete r->imp;
        r->imp = nullptr;
    }
    r->data.assign((const char*)data, (const char*)data + len);
    r->imp = new btBulletWorldImporter(r->world);
    return r->imp->loadFileFromMemory(r->data.data(), len) ? 1 : 0;
}

AMMO_DNA_EXPORT int ammo_dna_reader_num_shapes(void* handle) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    return r->imp ? r->imp->getNumCollisionShapes() : 0;
}

AMMO_DNA_EXPORT void* ammo_dna_reader_shape(void* handle, int index) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    return r->imp ? r->imp->getCollisionShapeByIndex(index) : nullptr;
}

AMMO_DNA_EXPORT int ammo_dna_reader_num_bodies(void* handle) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    return r->imp ? r->imp->getNumRigidBodies() : 0;
}

AMMO_DNA_EXPORT void* ammo_dna_reader_body(void* handle, int index) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    return r->imp ? r->imp->getRigidBodyByIndex(index) : nullptr;
}

AMMO_DNA_EXPORT int ammo_dna_reader_num_constraints(void* handle) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    return r->imp ? r->imp->getNumConstraints() : 0;
}

AMMO_DNA_EXPORT void* ammo_dna_reader_constraint(void* handle, int index) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    return r->imp ? r->imp->getConstraintByIndex(index) : nullptr;
}

AMMO_DNA_EXPORT void ammo_dna_reader_destroy(void* handle) {
    AmmoDnaReader* r = (AmmoDnaReader*)handle;
    if (r) {
        if (r->imp) {
            r->imp->deleteAllData();
            delete r->imp;
        }
        delete r;
    }
}

/* ------------------------------------------------------------------ */
/* BVH 原地序列化                                                      */
/* ------------------------------------------------------------------ */

AMMO_DNA_EXPORT int ammo_bvh_size(void* shape) {
    btBvhTriangleMeshShape* s = (btBvhTriangleMeshShape*)shape;
    btOptimizedBvh* bvh = s->getOptimizedBvh();
    return bvh ? bvh->calculateSerializeBufferSize() : 0;
}

AMMO_DNA_EXPORT int ammo_bvh_serialize(void* shape, void* out, int size) {
    btBvhTriangleMeshShape* s = (btBvhTriangleMeshShape*)shape;
    btOptimizedBvh* bvh = s->getOptimizedBvh();
    if (!bvh) return 0;
    return bvh->serializeInPlace(out, (unsigned)size, false) ? 1 : 0;
}

AMMO_DNA_EXPORT void* ammo_bvh_deserialize(void* data, int size) {
    return btOptimizedBvh::deSerializeInPlace(data, (unsigned)size, false);
}

AMMO_DNA_EXPORT void* ammo_bvh_from_shape(void* shape) {
    return ((btBvhTriangleMeshShape*)shape)->getOptimizedBvh();
}

// shape 必须用 buildBvh=false 构造，否则 m_ownsBvh 断言会失败
AMMO_DNA_EXPORT int ammo_bvh_to_shape(void* shape, void* bvh) {
    ((btBvhTriangleMeshShape*)shape)->setOptimizedBvh((btOptimizedBvh*)bvh);
    return 1;
}

/* ------------------------------------------------------------------ */
/* util                                                                */
/* ------------------------------------------------------------------ */

// BVH buffer 需要 16 字节对齐
AMMO_DNA_EXPORT void* ammo_dna_alloc(int size) {
    return btAlignedAlloc((size_t)size, 16);
}

AMMO_DNA_EXPORT void ammo_dna_free(void* ptr) {
    btAlignedFree(ptr);
}

AMMO_DNA_EXPORT int ammo_dna_version() {
    return 1;
}
