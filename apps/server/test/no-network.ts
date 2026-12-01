globalThis.fetch = async () => {
  throw new Error('Network is disabled in server specs; mock fetch explicitly.')
}
