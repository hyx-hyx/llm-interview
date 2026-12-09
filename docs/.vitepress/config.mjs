import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: '图解大模型面试',
  description: '用动画和图解，把大模型面试题讲到根上',
  base: process.env.CI ? '/llm-interview/' : '/',
  head: [
    ['meta', { name: 'theme-color', content: '#0b1020' }]
  ],
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '开始阅读', link: '/chapters/token' }
    ],
    sidebar: [
      {
        text: '第一章 · 基础',
        items: [
          { text: 'Token 与上下文窗口', link: '/chapters/token' }
        ]
      }
    ],
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一节', next: '下一节' },
    darkModeSwitchLabel: '外观',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    lastUpdated: {
      text: '最后更新',
      formatOptions: { dateStyle: 'short', timeStyle: 'short' }
    },
    footer: {
      message: '用动画讲原理，用图解过面试',
      copyright: 'MIT Licensed'
    }
  }
})
