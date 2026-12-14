/**
 * ammo-runtime-extra.d.ts
 *
 * 手写片段：声明 Emscripten 运行时挂在 `Ammo` 上的成员
 * （来自 `EXTRA_EXPORTED_RUNTIME_METHODS` / 运行时赋值，不在 `ammo.idl` 中，
 * 因此 webidl2ts 生成不出来）。
 *
 * 本文件**不是独立可消费的声明文件**：它没有 import/export，单独引入不会合并进
 * `ammo.d.ts` 的 default export 类型。`types/gen-ammo-dts.js` 会在生成 `ammo.d.ts`
 * 时把本文件内容追加到 `ammo.d.ts` 末尾（见 `types/README.md`），追加后与
 * `declare function Ammo` 处于同一文件作用域，才会合并进 `typeof Ammo`。
 */
declare module Ammo {
    /**
     * 把 JS 函数注册进 wasm 函数表并返回其函数指针。
     *
     * 签名串使用 `INTERNAL_TICK_CALLBACK_SIGNATURE`（当前为 "vif"，即
     * `void(int worldPtr, float timeStep)`）。使用完毕必须调用 `removeFunction(ptr)`
     * 释放槽位，否则函数表会泄漏。
     */
    function addFunction(func: (...args: any[]) => any, signature: string): number;

    /** 释放 `addFunction` 返回的函数指针（移除 wasm 函数表里的槽位）。 */
    function removeFunction(ptr: number): void;

    /** 把 wasm 内存中的指针还原成对应绑定类的对象。 */
    function wrapPointer<T>(ptr: number, clazz: new (...args: any[]) => T): T;

    /** `setInternalTickCallback` 回调的 wasm 签名，值为 "vif"：`void(int worldPtr, float timeStep)`。 */
    const INTERNAL_TICK_CALLBACK_SIGNATURE: string;
}
