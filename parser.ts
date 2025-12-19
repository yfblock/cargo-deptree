#!/usr/bin/env bash

/**
 *
 */
interface Package {
  name: string;
  version: string;
  source: string | null;
  dependencies: Array<{ name: string }>;
}

interface CargoMetadata {
  packages: Package[];
  workspace_members: string[];
  target_directory: string;
}

/**
 * 获取 Cargo 元数据
 * 
 * 该函数使用 `cargo metadata` 命令获取当前 Rust 项目的元数据。
 * 它会解析输出的 JSON 数据，并返回一个包含包信息的对象。
 * 
 * @throws {Error} 如果命令执行失败或输出无法解析，将抛出错误。
 * 
  * @example
 * ```ts
 * const metadata = await getCargoMetadata();
 * console.log(metadata.packages);
 * ```
 * @returns 
 */
async function getCargoMetadata() {
  const command = new Deno.Command("cargo", {
    args: ["metadata", "--format-version", "1"], // --no-deps 只查看当前 workspace
    stdout: "piped",
    stderr: "piped",
  });

  const { code, stdout, stderr } = await command.output();

  if (code !== 0) {
    const errorString = new TextDecoder().decode(stderr);
    console.error("%c错误: 无法运行 cargo metadata", "color: red");
    console.error(errorString);
    Deno.exit(1);
  }

  const jsonString = new TextDecoder().decode(stdout);
  const data: CargoMetadata = JSON.parse(jsonString);

  return data;
}

try {
  const metadata = await getCargoMetadata();

  console.log("\n%c项目概览:", "font-weight: bold; color: yellow");
  console.log(`--------------------------------`);

  metadata.packages.forEach((pkg) => {
    if(!pkg.name.startsWith("ax"))
      return; // 只显示以 "ax" 开头的包
    console.log(`📦 包名: %c${pkg.name}`, "color: green");
    console.log(`   版本: ${pkg.version}`);
    console.log(`   依赖数: ${pkg.dependencies.length}`);
    console.log(`   源: ${pkg.source || "本地"}`);
    
    if (pkg.dependencies.length > 0) {
      console.log(`   直接依赖: ${pkg.dependencies.map(d => d.name).join(", ")}`);
    }
    console.log(`--------------------------------`);
  });

} catch (err: any) {
  console.error("解析失败:", err.message);
}
