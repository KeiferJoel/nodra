export function memoryStorage() {
  const records = new Map();
  let pending = Promise.resolve();
  return {
    records,
    transaction(fn) {
      const operation = pending.then(async () => {
        const snapshot = structuredClone(records);
        const result = await fn({
          get: async key => structuredClone(snapshot.get(key)),
          put: async (key, value) => { snapshot.set(key, structuredClone(value)); },
        });
        records.clear();
        for (const [key, value] of snapshot) records.set(key, value);
        return result;
      });
      pending = operation.catch(() => {});
      return operation;
    },
  };
}

