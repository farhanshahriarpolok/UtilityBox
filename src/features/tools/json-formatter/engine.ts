export type JsonFormatMode = 'pretty' | 'minify';

export type JsonFormatResult =
  | {
      ok: true;
      output: string;
      parsedType: string;
      lineCount: number;
      byteSize: number;
    }
  | {
      ok: false;
      error: string;
      line: number | null;
      column: number | null;
    };

function getLineAndColumn(input: string, position: number): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(position, input.length));
  const slice = input.slice(0, clamped);
  const lines = slice.split('\n');
  const line = lines.length;
  const lastLine = lines[lines.length - 1] ?? '';
  const column = lastLine.length + 1;
  return { line, column };
}

function extractSyntaxPosition(
  input: string,
  message: string,
): { line: number | null; column: number | null } {
  const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
  if (lineColMatch?.[1] && lineColMatch[2]) {
    return {
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
    };
  }

  const posMatch = /position\s+(\d+)/i.exec(message);
  if (posMatch?.[1]) {
    return getLineAndColumn(input, Number(posMatch[1]));
  }

  return { line: null, column: null };
}

function describeJsonType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return `array (${value.length} items)`;
  if (typeof value === 'object') return `object (${Object.keys(value).length} keys)`;
  return typeof value;
}

export function formatJson(
  input: string,
  mode: JsonFormatMode = 'pretty',
  indent: 2 | 4 = 2,
): JsonFormatResult {
  if (!input.trim()) {
    return {
      ok: false,
      error: 'Please enter JSON input to validate or format.',
      line: null,
      column: null,
    };
  }

  try {
    const parsed: unknown = JSON.parse(input);
    const output =
      mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
    const lineCount = output.split('\n').length;
    const byteSize = new TextEncoder().encode(output).length;

    return {
      ok: true,
      output,
      parsedType: describeJsonType(parsed),
      lineCount,
      byteSize,
    };
  } catch (err) {
    const rawMessage = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    const { line, column } = extractSyntaxPosition(input, rawMessage);
    const locationSuffix =
      line !== null && column !== null ? ` (Line ${line}, Column ${column})` : '';

    return {
      ok: false,
      error: `${rawMessage}${locationSuffix}`,
      line,
      column,
    };
  }
}
