// Declarations for remote Deno/Hono modules so the editor / tsc won't complain.
declare module 'https://deno.land/x/hono@v3.0.4/mod.ts' {
  export const Hono: any;
  export default Hono;
}

declare module 'https://deno.land/x/hono@v3.0.4/middleware/cors/mod.ts' {
  const cors: any;
  export { cors };
  export default cors;
}

declare module 'https://deno.land/x/hono@v3.0.4/middleware/logger/mod.ts' {
  const logger: any;
  export { logger };
  export default logger;
}
