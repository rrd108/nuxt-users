// Nuxt auto-imports this file, but it has nothing to bundle. The build breaks if the module ever loads
// all of `#imports` at once (`await import('#imports')`) instead of naming what it needs.
declare module 'untyped-package.vue' {
  const component: object
  export default component
}
