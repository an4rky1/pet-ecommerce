import { execSync } from 'child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { resolve, basename } from 'path';

interface ProtoGenOptions {
  protoDir: string;
  outputDir: string;
  clean?: boolean;
}

export function generateTypesFromProtos(options: ProtoGenOptions): void {
  const { protoDir, outputDir, clean = true } = options;

  if (!existsSync(protoDir)) {
    console.error(`Proto directory not found: ${protoDir}`);
    process.exit(1);
  }

  if (clean && existsSync(outputDir)) {
    console.log(`Cleaning output directory: ${outputDir}`);
  }

  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  const protoFiles = readdirSync(protoDir).filter((f) => f.endsWith('.proto'));

  if (protoFiles.length === 0) {
    console.log('No .proto files found.');
    return;
  }

  for (const file of protoFiles) {
    const inputPath = resolve(protoDir, file);
    const serviceName = basename(file, '.proto');
    const outputPath = resolve(outputDir, `${serviceName}.ts`);

    console.log(`Generating types for ${file}...`);

    const command = [
      'npx',
      'protoc',
      `--proto_path=${protoDir}`,
      `--plugin=protoc-gen-ts=${resolve('node_modules/.bin/protoc-gen-ts')}`,
      `--ts_out=${outputDir}`,
      `--ts_opt=nestJs`,
      file,
    ].join(' ');

    try {
      execSync(command, { stdio: 'inherit', cwd: protoDir });
      console.log(`  -> ${outputPath}`);
    } catch (error) {
      console.error(`Failed to generate types for ${file}:`, error);
    }
  }

  console.log('Type generation complete.');
}

if (require.main === module) {
  const protoDir = process.env.PROTO_DIR || resolve(process.cwd(), 'libs/contracts/proto');
  const outputDir = process.env.PROTO_OUTPUT || resolve(process.cwd(), 'libs/contracts/src/generated');

  generateTypesFromProtos({ protoDir, outputDir });
}
