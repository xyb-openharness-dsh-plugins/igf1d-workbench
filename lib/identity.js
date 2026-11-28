/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（原发性胰岛素样生长因子-1 缺乏症 · 小素宝 IgfPal · 罕见病 R3 #65）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（igf1d-main）。
 * `API_PREFIX` 必须为包名 slug（igf1d-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'igf1d-main'
export const PACKAGE_NAME = '@xyb-community/igf1d-workbench'
export const API_PREFIX = 'igf1d'
export const HOME_DIR = 'igf1d'
export const DB_FILE = 'igf1d_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7865
