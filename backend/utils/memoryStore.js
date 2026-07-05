const store = globalThis.__wellnessMemoryStore || {
  users: [],
  entries: [],
  nextUserId: 1,
  nextEntryId: 1,
};

globalThis.__wellnessMemoryStore = store;

export function getMemoryStore() {
  return store;
}

export function findMemoryUserByEmail(email) {
  return store.users.find((user) => user.email.toLowerCase() === String(email).toLowerCase()) || null;
}

export function findMemoryUserById(userId) {
  return store.users.find((user) => user.id === String(userId)) || null;
}

export function createMemoryUser({ name, email, password }) {
  const user = {
    id: String(store.nextUserId++),
    name,
    email: email.toLowerCase(),
    password,
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  return user;
}

export function updateMemoryUser(userId, updates) {
  const user = findMemoryUserById(userId);
  if (!user) return null;
  Object.assign(user, updates);
  return user;
}

export function updateMemoryUserPassword(userId, password) {
  const user = findMemoryUserById(userId);
  if (!user) return null;
  user.password = password;
  return user;
}

export function createMemoryEntry(entryData) {
  const entry = {
    _id: String(store.nextEntryId++),
    id: String(store.nextEntryId - 1),
    ...entryData,
    createdAt: new Date().toISOString(),
  };
  store.entries.push(entry);
  return entry;
}

export function listMemoryEntriesForUser(userId) {
  return store.entries.filter((entry) => entry.userId === String(userId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
