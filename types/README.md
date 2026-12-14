# types/

本目录保存 ammo.js 的 TypeScript 类型与 DNA/BVH 序列化封装，便于追踪绑定变化、在项目中直接复用。

> 序列化/反序列化的完整时序、所有权与限制见 [`../docs/SERIALIZATION.md`](../docs/SERIALIZATION.md)。

| 文件 | 来源 | 说明 |
| --- | --- | --- |
| `ammo.d.ts` | 由 `ammo.idl` 生成 | 与 `EXPORTED_FUNCTIONS` / WebIDL 绑定一一对应，**不要手改** |
| `ammo-runtime-extra.d.ts` | 手写片段 | Emscripten 运行时成员（`addFunction`/`removeFunction`/`wrapPointer`/`INTERNAL_TICK_CALLBACK_SIGNATURE`）的 `declare module Ammo` 片段，生成 `ammo.d.ts` 时由 `gen-ammo-dts.js` 追加到文件末尾；**不要单独引入** |
| `ammo-dna-native.d.ts` | 手写 | `ammo_dna_api.cpp` 的 `extern "C"` API 声明 |
| `AmmoDna.ts` | 手写 | DNA/BVH 的薄封装（writer/reader/bvh/buffer 生命周期） |
| `gen-ammo-dts.js` | 工具 | 从 `../ammo.idl` 重新生成 `ammo.d.ts` |
| `tsconfig.json` | 工具 | 用 `tsc --noEmit` 校验以上三个 TS 文件 |

## 重新生成 ammo.d.ts

```powershell
npm i -D webidl2ts@1.0.4 typescript@4.0.5
node types/gen-ammo-dts.js
```

必须使用 **webidl2ts 1.0.4 + typescript 4.0.5**：

- `webidl2ts` 1.0.4 的 `printEmscriptenModule` 调用的是 TS 4.0 风格的
  `ts.createTypeParameterDeclaration('T')` 与 `ts.createFunctionDeclaration(..., string, ...)`，
  在 TS 4.9+ 下会抛 `TypeError: Cannot create property 'pos' on string 'T'`；
- `webidl2ts` 自带的 yargs CLI 在 Node 24 下会报
  `Error: invalid arguments: missing required property "description"`，
  所以 `gen-ammo-dts.js` 绕开 CLI，直接调用 `parseIDL` / `convertIDL` / `printEmscriptenModule`。

生成后提交 `ammo.d.ts` 的 diff，这样 IDL 与类型定义始终同步、可审查。

`gen-ammo-dts.js` 写出 `ammo.d.ts` 前会读取同目录的手写片段 `ammo-runtime-extra.d.ts`，
并以 `declare module Ammo { ... }` 形式追加到文件末尾——这些 Emscripten 运行时成员
（`addFunction` / `removeFunction` / `wrapPointer` / `INTERNAL_TICK_CALLBACK_SIGNATURE`）
不在 `ammo.idl` 里，需要与 `declare function Ammo` 同文件合并进 `typeof Ammo`。
修改片段后重新执行生成命令即可，不要把片段直接抄进 `ammo.d.ts`。

## 校验

```powershell
npx tsc -p types/tsconfig.json
```

## C++ Doxygen 注释自动注入

`gen-ammo-dts.js` 会读取 `../docs/ammo-docs.json`，按「IDL 类名.成员名」把 Bullet 头文件里的 Doxygen 注释注入到 `ammo.d.ts`。

生成/更新文档表：

```powershell
py -3 tools/extract-docs.py
```

需要 libclang（LLVM）与 `py -3 -m pip install clang`。当前提取结果：136 个接口、92 个类有注释、238/706 个成员（33.7%）。

提取规则：

- 只处理 `ammo.idl` 中出现的接口与成员，IDL 未导出的 C++ 成员不会进入结果；
- 匹配顺序：精确名 → IDL 别名映射（`x`→`getX`、`op_mul`→`operator*`）→ 忽略大小写；
- 同名重载优先取参数个数一致的签名；
- 沿 C++ 基类向上查找继承成员，并按 IDL `implements` 复制父接口注释；
- 过滤注释掉的旧代码（含 `;`/`{}` 的块）。

注入后的 JSDoc 同时带签名映射：

```ts
/**
 * 原文注释（如果有）
 * @remarks IDL: `void proceedToTransform([Const, Ref] btTransform newTrans);`
 * @remarks C++: `void proceedToTransform(const btTransform &);` (bullet/src/BulletDynamics/Dynamics/btRigidBody.h:193)
 */
```

即使 C++ 成员没有 Doxygen 注释，也会生成 `@remarks IDL` / `@remarks C++` 两行签名；33.7% 的覆盖率只影响第一段原文文本，不影响签名映射。需要补原文时在 `ammo.idl` 写 `///`。

## 与 DNA 构建的对应关系

`ammo.d.ts` 只覆盖 WebIDL 绑定；DNA API（`_ammo_dna_*` / `_ammo_bvh_*`）由
`ammo_dna_api.cpp` 通过 `EXPORTED_FUNCTIONS` 直接挂在 `Ammo` 模块上，
因此类型写在 `ammo-dna-native.d.ts`，运行期由 `AmmoDna.ts` 消费。

改 `ammo_dna_api.cpp` 的签名时，要同步修改：

1. `ammo-dna-native.d.ts`
2. `AmmoDna.ts` 中的 `AmmoDnaModule`
3. `types/README.md` 的 API 语义说明（如有变化）

## constraints（约束）序列化

`writeScene(world, flags)` 的 `flags` bit0 为 1 时，会把 world 里的 constraint 一并写入：

- 写端要求 body 先写（constraint 的 `rbA/rbB` 是引用，靠 body 的序列化注册）；
- 读端 `AmmoDnaReader` 有两种用法：
  - 不传 `world`：读回后手动 `world.addConstraint(c, true)`；
  - 传 `world`：`load()` 时自动 `addRigidBody` / `addConstraint`。
- 读端支持 `P2P / Hinge / ConeTwist / D6 / D6Spring / Slider / Gear`；`Fixed / D6Spring2 / Contact` 没有对应 case。

