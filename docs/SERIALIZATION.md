# Bullet DNA / BVH 序列化参考

> 适用产物：`p:\ammo-custom-build\20261205-0439\`（A+B+C+DNA+constraints）
> 对应提交：`d86d073`（`feat(dna): serialize constraints and add reader-with-world`）
> 本文记录所有序列化/反序列化操作、时序约定与限制，供后续集成与排查使用。

---

## 1. 总览

项目里有两套「跳过重复计算」的路径：

| 路径 | 序列化内容 | 主要用途 |
| --- | --- | --- |
| **DNA / `.bullet`** | 完整 shape / body / compound / 整个 scene / constraints | 缓存碰撞体与刚体，跳过构造与（部分）BVH 构建 |
| **BVH 原地序列化** | 只序列化 `btOptimizedBvh` | 缓存 `btBvhTriangleMeshShape` 的 BVH，跳过最贵的 BVH build |

DNA 不是 JSON，也不是 protobuf：它是 Bullet 自带的二进制格式（`.bullet`），头部带版本与指针宽度，**与编译它的 wasm32 运行时绑定**。

核心文件：

| 文件 | 作用 |
| --- | --- |
| `p:\ammo.js-kripken\ammo_dna_api.cpp` | C API 实现（`extern "C"` + `EMSCRIPTEN_KEEPALIVE`） |
| `p:\ammo.js-kripken\CMakeLists.txt` | `BUILD_EXTRAS=ON`、链接 `BulletFileLoader` / `BulletWorldImporter`、导出 `_ammo_dna_*` / `_ammo_bvh_*` |
| `p:\ammo.js-kripken\types\AmmoDna.ts` | TS 薄封装（writer / reader / bvh / buffer 生命周期） |
| `p:\ammo.js-kripken\types\ammo-dna-native.d.ts` | C API 的手写声明 |
| `p:\ammo.js-kripken\docs\SERIALIZATION.md` | 本文 |

---

## 2. DNA 格式

DNA 文件头 12 字节：

```
BULLETf_32_282
```

| 字段 | 含义 |
| --- | --- |
| `BULLETf` / `BULLETd` | 浮点精度（float / double） |
| 第 7 字节 `-` / `_` | 指针宽度：`-` = 64 位，`_` = 32 位 |
| 第 8 字节 `v` / `V` | 端序：`v` = 小端，`V` = 大端 |
| 第 9–11 字节 `282` | Bullet DNA 版本（写死在 `btSerializer.h:439-441`） |

当前产物是 **wasm32 + float + 小端**，头部为 `BULLETf_32_282`。桌面 64 位 Bullet 生成的是 `BULLETf-64-282`，两者 DNA 不同，**文件不能互换**。

`btBulletFile::parse` 用的是编译进二进制的 DNA（`sBulletDNAstr` / `sBulletDNAstr64`），不是从文件头动态解析，因此 DNA 版本/指针宽度必须与运行时一致。

---

## 3. C API 参考

所有指针都是 wasm 线性内存里的整数地址。`handle` 由 `*_create` 创建，必须 `*_destroy`。

### 3.1 Writer

| 函数 | 说明 |
| --- | --- |
| `void* ammo_dna_writer_create()` | 内部 `new btDefaultSerializer()` |
| `void ammo_dna_writer_start(handle)` | `startSerialization()` |
| `void ammo_dna_writer_write_shape(handle, shape)` | 写单个 shape（`serializeSingleShape`） |
| `void ammo_dna_writer_write_body(handle, body)` | 先写 body 的 shape，再 `serializeSingleObject(body)` |
| `void ammo_dna_writer_write_compound(handle, shape)` | 写 compound；未序列化的 child 会递归写入 |
| `void ammo_dna_writer_write_scene(handle, world, flags)` | 遍历 world 的 collision objects；`flags & 1` 时追加 constraints |
| `int ammo_dna_writer_finish(handle)` | `finishSerialization()` |
| `void* ammo_dna_writer_buffer(handle)` | 返回内部 buffer 指针（只读，不要 free） |
| `int ammo_dna_writer_size(handle)` | 返回当前 buffer 字节数 |
| `void ammo_dna_writer_destroy(handle)` | 释放 serializer 与 handle |

`flags`：

| bit | 含义 |
| --- | --- |
| 0 | 同时写 world 里的 constraints（要求 body 已写入） |
| 其余 | 保留 |

### 3.2 Reader

| 函数 | 说明 |
| --- | --- |
| `void* ammo_dna_reader_create()` | 不挂 world，读回对象只创建不加入 |
| `void* ammo_dna_reader_create_with_world(world)` | 读回时自动 `addRigidBody` / `addConstraint` |
| `int ammo_dna_reader_load(handle, data, len)` | 解析；返回 0 表示失败 |
| `int ammo_dna_reader_num_shapes(handle)` | 读回的 shape 数 |
| `void* ammo_dna_reader_shape(handle, index)` | 第 index 个 shape |
| `int ammo_dna_reader_num_bodies(handle)` | 读回的 body 数 |
| `void* ammo_dna_reader_body(handle, index)` | 第 index 个 body |
| `int ammo_dna_reader_num_constraints(handle)` | 读回的 constraint 数 |
| `void* ammo_dna_reader_constraint(handle, index)` | 第 index 个 constraint |
| `void ammo_dna_reader_destroy(handle)` | `deleteAllData()` + 释放 handle |

`load` 内部会把输入字节拷贝进 `std::vector<char>`，因为 `loadFileFromMemory` 可能就地做端序转换；**调用方传的 buffer 在 load 返回后即可释放**。

### 3.3 BVH

| 函数 | 说明 |
| --- | --- |
| `int ammo_bvh_size(shape)` | `calculateSerializeBufferSize()`；0 表示没有 BVH |
| `int ammo_bvh_serialize(shape, out, size)` | `serializeInPlace(out, size, false)` |
| `void* ammo_bvh_deserialize(data, size)` | `deSerializeInPlace`，返回 buffer 内的 BVH 指针 |
| `void* ammo_bvh_from_shape(shape)` | `getOptimizedBvh()` |
| `int ammo_bvh_to_shape(shape, bvh)` | `setOptimizedBvh(bvh)` |

### 3.4 util

| 函数 | 说明 |
| --- | --- |
| `void* ammo_dna_alloc(size)` | `btAlignedAlloc(size, 16)`，16 字节对齐 |
| `void ammo_dna_free(ptr)` | `btAlignedFree` |
| `int ammo_dna_version()` | C API ABI 版本（当前 1） |

---

## 4. TypeScript 封装

`types/AmmoDna.ts` 暴露：

| 导出 | 说明 |
| --- | --- |
| `AmmoDnaWriter` | `start()` / `writeShape()` / `writeBody()` / `writeCompound()` / `writeScene(world, flags)` / `finish()` → `Uint8Array` / `dispose()` |
| `AmmoDnaReader` | `new AmmoDnaReader(ammo, world?)` / `load(bytes)` / `numShapes` / `shape(i)` / `numBodies` / `body(i)` / `numConstraints` / `constraint(i)` / `dispose()` |
| `AmmoBvh` | `size(shape)` / `serialize(shape)` → `Uint8Array` / `deserialize(bytes)` → `AmmoBvhBuffer` / `fromShape(shape)` |
| `AmmoBvhBuffer` | `pointer` / `attach(shape)` / `dispose()` |
| `exportShape` / `exportBody` / `exportCompound` / `exportScene` | 一次性便捷函数，内部自动 dispose writer |

`AmmoDnaModule` 接口与 `types/ammo-dna-native.d.ts` 是同一套签名；改 C API 时**两处都要改**。

---

## 5. 写（序列化）时序

### 5.1 单 shape

```
writer_create
  → start
  → write_shape(shape)
  → finish
  → buffer + size（立即 HEAPU8.slice）
  → destroy
```

`serializeSingleShape` 内部自己 `calculateSerializeBufferSize` → `allocate` → `serialize` → `finalizeChunk(BT_SHAPE_CODE)`，调用方不需要再 allocate。

### 5.2 单 body

```
start
  → write_body(body)      // 内部：body->getCollisionShape()->serializeSingleShape()
                          //       body->serializeSingleObject()
  → finish
```

**body 之前必须先写它的 shape**。`btCollisionObject::serialize` 只写 `m_collisionShape` 的「唯一指针」，不会递归 shape；如果先写 body，读回时 `m_shapeMap.find` 失败，日志会打印 `error: no shape found`，body 的 shape 为空。`write_body` 已经内嵌了「先写 shape」，所以单 body 场景直接用 `write_body` 即可。

### 5.3 compound

```
start → write_compound(compound) → finish
```

`btCompoundShape::serialize` 会遍历 child：对已经序列化的 child 只写指针，对未序列化的 child 递归 `serialize` + `finalizeChunk`。因此 compound 整体导出会自动包含所有 children 及其局部 transform。

### 5.4 整个 scene

```
start
  → write_scene(world, flags)
       for obj in world.getCollisionObjectArray():
           if obj.collisionShape: write shape
           write obj
       if flags & 1:
           for c in world.getNumConstraints():
               allocate(len) → c.serialize() → finalizeChunk(BT_CONSTRAINT_CODE)
  → finish
```

注意：**不要**调用 `btDiscreteDynamicsWorld::serialize`。它在内部自己 `startSerialization` / `finishSerialization`，只写 world info + rigid bodies + collision objects，**不写 constraints**；而且会和外层 writer 的生命周期冲突。

scene 的遍历顺序就是 `getCollisionObjectArray()` 的顺序；读回后 `numBodies` 与 `numShapes` 的顺序与写入顺序一致（shape 可能因为 compound 递归而多出一些，按需用 `shape(i)` 取）。

### 5.5 constraints

写约束有三个前提：

1. `flags & 1`；
2. 约束引用的 body 已经在同一个 writer 里写过（`btTypedConstraint::serialize` 通过 `getUniquePointer(&m_rbA)` 找 body 的 chunk；`m_rbA` 是 `btRigidBody&` 引用，`&m_rbA` 就是 body 地址）；
3. 约束已经 `world.addConstraint(c, true)`。

`btTypedConstraint` 没有 `serializeSingleObject` 辅助，所以手动写 chunk：

```cpp
int len = c->calculateSerializeBufferSize();
btChunk* chunk = ser->allocate(len, 1);
const char* type = c->serialize(chunk->m_oldPtr, ser);
ser->finalizeChunk(chunk, type, BT_CONSTRAINT_CODE, (void*)c);
```

---

## 6. 读（反序列化）时序

### 6.1 不挂 world

```
reader_create
  → load(bytes)
  → num_shapes / shape(i)
  → num_bodies / body(i)
  → num_constraints / constraint(i)
  → 用 Ammo.wrapPointer(ptr, 具体类型) 包装
  → （可选）world.addRigidBody(body) / world.addConstraint(c, true)
  → reader_destroy
```

`load` 之后对象归 reader 所有；`reader_destroy` 会 `deleteAllData()` 删除它们。**不要**在 destroy 之后继续使用任何 shape/body/constraint 指针。

### 6.2 挂 world

```
world = new btDiscreteDynamicsWorld(...)
reader = reader_create_with_world(world)
reader.load(bytes)        // body/constraint 自动加入 world
...
reader_destroy()          // 删除对象
world 继续使用或销毁
```

`btWorldImporter::convertAllObjects` 的顺序是：

```
BVH → collision shapes → dynamicsWorldInfo → rigid bodies → collision objects → constraints
```

因此读回 constraint 时它引用的 body 已经创建完毕。

**生命周期陷阱**：`reader_destroy()` 的 `deleteAllData()` 会删除 body/constraint，但 world 里仍然保存着这些指针。如果 world 还要继续 step，必须先 `world.removeRigidBody` / `removeConstraint`，或者让 reader 比 world 活得更久（即先销毁 world，再销毁 reader——但 world 析构不会删除 body，通常安全）。推荐做法：读回的 world 与 reader 同生命周期，或读回后把所有权转交给业务层（不要 reader_destroy，只 writer/reader 少量泄漏可接受时另说）。

### 6.3 BVH 恢复

```
size = ammo_bvh_size(shape)                  // 0 表示没有 BVH
buf  = ammo_dna_alloc(size)                  // 必须 16 字节对齐
ammo_bvh_serialize(shape, buf, size)
bytes = HEAPU8.slice(buf, buf + size)        // 存盘/存 IndexedDB
ammo_dna_free(buf)                           // 临时 buffer 可以释放
...
// 恢复：
buf2 = ammo_dna_alloc(bytes.length)
HEAPU8.set(bytes, buf2)
bvh  = ammo_bvh_deserialize(buf2, bytes.length)   // 返回 buf2 内指针
shape2 = new btBvhTriangleMeshShape(mesh, true, false)  // 第三个参数必须 false
ammo_bvh_to_shape(shape2, bvh)
// buf2 必须比 shape2 活得更久；shape2 不会 delete bvh
```

要点：

- `serializeInPlace` 要求 buffer **16 字节对齐**（`btOptimizedBvh.h:49-54` 的注释）；
- 序列化会清掉目标 buffer 内副本的 vtable，`deSerializeInPlace` 会重建；
- `deSerializeInPlace` 返回的是 **buffer 内部**的指针，不是新分配的对象；
- `btBvhTriangleMeshShape::setOptimizedBvh` 会 `btAssert(!m_ownsBvh)`，所以 shape 必须用 `buildBvh=false` 构造；
- shape 不会 delete 传入的 bvh，buffer 的释放由调用方负责，且必须晚于 shape 的销毁；
- 只有 `btBvhTriangleMeshShape` 有这套 BVH 原地接口，其它 shape 没有。

---

## 7. 支持矩阵

### 7.1 Collision shape

| shape | 读回 | 备注 |
| --- | --- | --- |
| `btBoxShape` / `btSphereShape` / `btCapsuleShape` / `btCylinderShape` / `btConeShape` / `btMultiSphereShape` | ✅ | 基本几何体 |
| `btConvexHullShape` | ✅ | 只 `addPoint`，`initializePolyhedralFeatures()` 被注释掉（`btWorldImporter.cpp:373`），SAT 缓存需手动补 |
| `btCompoundShape` | ✅ | children 与局部 transform 递归保留 |
| `btBvhTriangleMeshShape` | ✅ | 含 `btOptimizedBvh` 与 `btTriangleInfoMap` |
| `btGImpactMeshShape` | ✅ | |
| `btScaledBvhTriangleMeshShape` | ✅ | `SCALED_TRIANGLE_MESH` |
| `btStaticPlaneShape` | ✅ | |
| `btHeightfieldTerrainShape` | ❌ | 没有 `serialize`；读端无 case，CLI 实测 `unsupported shape type (24)`，`numShapes=0` |
| 软体（SoftBody） | ❌ | 读端 `SOFTBODY` 分支直接 `return 0` |

### 7.2 Constraint

| constraint | 读回 |
| --- | --- |
| `btPoint2PointConstraint` | ✅（额外写 `m_pivotInA` / `m_pivotInB`） |
| `btHingeConstraint` | ✅ |
| `btConeTwistConstraint` | ✅ |
| `btSliderConstraint` | ✅ |
| `btD6Constraint` / `btD6SpringConstraint` | ✅ |
| `btGearConstraint` | ✅ |
| `btFixedConstraint` | ❌（读端无 case） |
| `btD6Spring2Constraint` | ❌（读端无 case） |
| Contact constraint | ❌ |

---

## 8. 限制与已知问题

1. **DNA 与指针宽度绑定**。wasm32 产物是 `BULLETf_32_282`；不要拿桌面 64 位的 `.bullet` 给 wasm 读，反之亦然。
2. **版本写死 282**。升级 Bullet 后如果 DNA 布局变化，旧缓存会解析失败或静默丢字段；缓存要带版本号，升级后整体失效。
3. **heightfield 不能 DNA**。地形需要走独立路径：缓存高度数据 + 重建 `btHeightfieldTerrainShape`，或只缓存 VHACD/凸包结果。
4. **convex hull 的 SAT 缓存丢失**。读回后如需精确接触，手动调用 `initializePolyhedralFeatures()`；否则可能退化为点集接触。
5. **`getRigidBodyA/B` 没有导出**。`btTypedConstraint::getRigidBodyA()` 返回 `btRigidBody&`，webidl_binder 生成 `return &self->getRigidBodyA();` 会与 const 重载冲突（16 个 `no viable conversion`），所以从 IDL 移除了。需要读约束两端 body 时，走自定义 C API 或从读回的 body 列表反查。
6. **`getAabb` 的三参数 `[Ref]` binder bug**。binder 生成的 JS 包装只对 `t`、`aabbMin` 做 `.ptr` 转换，漏了 `aabbMax`，输出永远是 (0,0,0)。已在 IDL 移除 `btCollisionShape.getAabb`；需要 AABB 时用 `calculateLocalInertia` / `getAngularMotionDisc` 或自定义 C API。
7. **reader 拥有对象**。`reader_destroy` 会删除所有反序列化出来的 shape/body/constraint；destroy 之后所有指针失效。
8. **with_world 的 world 悬空风险**。`deleteAllData()` 删除 body 后，world 仍持有这些指针。reader 与 world 的生命周期要一起管理，或在 destroy 前手动 remove。
9. **`HEAPU8` 可能失效**。wasm 内存增长后旧的 `HEAPU8` 视图会失效；每次 `slice` / `set` 前重新读取 `ammo.HEAPU8`，不要长期缓存。
10. **writer buffer 不要 free**。`ammo_dna_writer_buffer` 返回的是 `btDefaultSerializer` 内部指针，由 `writer_destroy` 释放；JS 侧只 `slice` 拷贝。
11. **`getCurrentBufferSize()` 的计数**。`btDefaultSerializer(0)` 在 `finishSerialization` 里动态组装 buffer，内部有 `m_currentSize` 与 `mysize` 两套计数；当前实测 `getCurrentBufferSize()` 与 `getBufferPointer()` 一致，但升级 Bullet 后要重新核对。
12. **未知 shape 静默跳过**。读端 `convertCollisionShape` 的 default 分支不报错，`loadFileFromMemory` 仍返回 1；判断成功要看 `numShapes` / `numBodies` 是否符合预期，不能只看 load 返回值。
13. **BVH buffer 对齐**。非 16 字节对齐的 buffer 传给 `serializeInPlace` / `deSerializeInPlace` 可能崩溃；统一用 `ammo_dna_alloc`。
14. **`btBvhTriangleMeshShape` 必须 `buildBvh=false`** 才能 `setOptimizedBvh`，否则 `btAssert(!m_ownsBvh)` 失败（Debug 构建）。
15. **软体不支持**。`SOFTBODY` 读回直接返回 0；项目里的软体（如果有）需要单独处理。
16. **constraints 的 flags 只在 scene 上生效**。单 body 的 `write_body` 不会写约束；需要约束时用 `write_scene(world, 1)`。
17. **`Ammo.addFunction` 的 tick 回调**要配对 `removeFunction`（`EXPORTED_RUNTIME_METHODS` 已加 `removeFunction`），否则回调表会泄漏。

---

## 9. 测试

### 9.1 桌面 CLI（`p:\ammo-custom-build\dna-cli`）

链接 Bullet + `Extras/Serialize`，对 6 类对象做「写 → 读 → 比较」：

| 用例 | 结果 |
| --- | --- |
| box | 9956 bytes，PASS |
| sphere | 9956 bytes，PASS |
| convex_hull | 10084 bytes，5→5 点还原，PASS |
| compound | 10276 bytes，children 2→2，PASS |
| bvh_triangle_mesh | 10480 bytes，BVH restored，PASS |
| heightfield | 9916 bytes，`unsupported shape type (24)`，PASS (expected) |

### 9.2 wasm 冒烟（`20261205-0439/test-dna.js`）

asm.js 与 wasm 各 25 项，覆盖 shape / body / compound / scene / BVH / constraints：

- 单 shape：DNA 头、load、数量、box 惯量还原；
- 单 body：load、数量、`getInvMass()` 还原；
- compound：load、child 数；
- scene：load、body 数；
- BVH：size、serialize、deserialize 返回 buffer 内指针、attach 到 `buildBvh=false` 的 shape、`from_shape` 一致；
- constraints：load、数量、指针非空、pivot 还原、手动 `addConstraint`、`with_world` 自动入 world、body 自动入 world。

结果：`ALL DNA TESTS PASS (50)`。

---

## 10. 构建信息

| 项 | 值 |
| --- | --- |
| 产物目录 | `p:\ammo-custom-build\20261205-0439\` |
| 提交 | `d86d07396d55ee7ac623861bc231ce64e647b5f9` |
| emsdk | 3.1.35（`a90c5abb…`） |
| CMake | 4.3.1-msvc1 |
| Ninja | 1.13.2 |
| CLOSURE | 0 |
| DNA 头 | `BULLETf_32_282` |
| `ammo.js` | 2944638 bytes |
| `ammo.wasm.js` | 1101318 bytes |
| `ammo.wasm.wasm` | 896922 bytes |

构建命令（完整）见 `p:\ammo-custom-build\20261205-0439\README.md`。

---

## 11. 集成到 PhantasyIsland 的注意事项

1. 新产物放 `frontView/projects/view-v2/src/assets/ammo-20261204/`，改 `PhantasyEngine/src/AmmoBootstrap.ts:8` 的 `PhysicsLoader('assets/ammo-20261204', ...)`；
2. 旧缓存数据必须带「DNA 头 + 提交号/版本」一起存，换产物后整体失效；
3. 物理手感（质量、惯量、摩擦、恢复系数）在换 ammo 后需要重新标定，DNA 只保证形状/质量/惯量等字段还原；
4. IndexedDB 里存 `Uint8Array` 时注意结构化克隆；大场景建议分 shape 缓存，而不是整 scene 缓存，避免 constraint 引用与 world 生命周期耦合。
