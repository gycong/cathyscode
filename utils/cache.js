const __CACHE__ = {}

export async function Cache(cache, fn) {
  const now = Date.now()
  if ((cache.expire || 0) < now || !cache.data) {
    const d = await fn()
    Object.assign(cache, d)
  }
  return cache
}

export function genCache(name) {
  if (__CACHE__[name]) {
    return __CACHE__[name]
  }
  return __CACHE__[name] = {}
}
