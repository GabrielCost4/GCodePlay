import { defineConfig } from '@playwright/test';
const baseURL = process.env['TEST_BASE_URL'] || 'http://127.0.0.1:4200';
export default defineConfig({testDir:'./e2e',use:{baseURL,launchOptions:{executablePath:process.env['CHROME_PATH'] || 'C:/Program Files/Google/Chrome/Application/chrome.exe'},reducedMotion:'reduce'},webServer:{command:'npm start',url:baseURL,reuseExistingServer:true,timeout:120000}});
