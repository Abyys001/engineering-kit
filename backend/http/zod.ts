import { applyDecorators, type ArgumentMetadata, BadRequestException, Injectable, type PipeTransform } from "@nestjs/common"
import { ApiBody, ApiQuery, ApiResponse } from "@nestjs/swagger"
import { type ZodType, z } from "zod"

/** Validates a body/query/param against a Zod schema; failures become 422 problem+json via the filter. */
@Injectable()
export class ZodValidationPipe<T extends ZodType> implements PipeTransform {
  constructor(private readonly schema: T) {}

  transform(value: unknown, _meta: ArgumentMetadata): z.output<T> {
    const result = this.schema.safeParse(value)
    if (!result.success) throw result.error
    return result.data
  }
}

/**
 * Zod 4 → OpenAPI 3.1 JSON Schema (draft 2020-12 is what OpenAPI 3.1 uses). Requests describe the
 * *input* shape (fields with defaults are optional); responses describe the *output* shape.
 */
export function openApiSchema(schema: ZodType, io: "input" | "output" = "input"): Record<string, unknown> {
  const json = z.toJSONSchema(schema, { target: "draft-2020-12", unrepresentable: "any", io }) as Record<string, unknown>
  delete json.$schema
  return json
}

export const ApiZodBody = (schema: ZodType, description?: string) =>
  ApiBody({ schema: openApiSchema(schema) as never, description })

export const ApiZodResponse = (status: number, schema: ZodType, description = "OK") =>
  ApiResponse({ status, description, schema: openApiSchema(schema, "output") as never })

/** One `@ApiQuery` per top-level key of an object schema. */
export function ApiZodQuery(schema: z.ZodObject) {
  return applyDecorators(
    ...Object.entries(schema.shape).map(([name, field]) =>
      ApiQuery({ name, required: !(field as ZodType).safeParse(undefined).success, schema: openApiSchema(field as ZodType) as never }),
    ),
  )
}

/** For handlers that receive raw input: throws a 400 with the issues (rarely needed; prefer the pipe). */
export function parseOrThrow<T extends ZodType>(schema: T, value: unknown): z.output<T> {
  const r = schema.safeParse(value)
  if (!r.success) throw new BadRequestException(r.error.issues.map((i) => i.message).join("; "))
  return r.data
}
