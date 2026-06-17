import { INITIAL_TOOLS } from '../constants/toolOptions';

const STORAGE_KEY = 'community-tool-board:v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeTools(value) {
  return Array.isArray(value) ? value : clone(INITIAL_TOOLS);
}

export function loadTools() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeTools(JSON.parse(raw)) : clone(INITIAL_TOOLS);
  } catch {
    return clone(INITIAL_TOOLS);
  }
}

export function saveTools(tools) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeTools(tools)));
}

export function resetTools() {
  const tools = clone(INITIAL_TOOLS);
  saveTools(tools);
  return tools;
}
