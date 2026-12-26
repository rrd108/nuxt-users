import { getTestOptions } from '../../test-setup'
import NuxtUsers from '../../../src/module'
import { BASE_CONFIG } from '../../../src/constants'

// Anonymous page requests never read the database, so SQLite is enough whatever DB_CONNECTOR is
const options = getTestOptions('sqlite', { path: './_pages-test' })

export default defineNuxtConfig({
  modules: [NuxtUsers],
  ...BASE_CONFIG,
  nuxtUsers: {
    ...options,
    autoMigrate: false,
    auth: { ...options.auth, whitelist: ['/about', '/docs/*'] },
  },
})
