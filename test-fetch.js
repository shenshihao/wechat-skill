#!/usr/bin/env node
/**
 * 微信公众号文章抓取测试脚本
 * 用法：node test-fetch.js <文章链接>
 */

const axios = require('axios');
const cheerio = require('cheerio');

async function fetchWechatArticle(url) {
  console.log('🔍 正在抓取：' + url);
  console.log('');
  
  const headers = {
    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15',
    'Accept': 'text/html,application/xhtml+xml',
    'Accept-Language': 'zh-CN,zh;q=0.9',
  };

  try {
    const response = await axios.get(url, { headers, timeout: 30000 });
    const $ = cheerio.load(response.data);
    
    // 提取信息
    const title = $('#activity-name').text().trim() || $('title').text().trim();
    const author = $('.rich_media_meta_nickname').text().trim();
    const publishTime = $('em[id="publish_time"]').text().trim();
    const content = $('.rich_media_content').text().trim().substring(0, 500);
    const images = $('.rich_media_content img[data-src]').length;
    
    // 输出结果
    console.log('✅ 抓取成功！');
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('📄 标题：' + (title || '无标题'));
    console.log('');
    console.log('👤 公众号：' + (author || '未知'));
    console.log('');
    console.log('🕐 发布时间：' + (publishTime || '未知'));
    console.log('');
    console.log('📝 内容预览：');
    console.log(content || '无法提取内容');
    console.log('');
    console.log('🖼️ 图片数量：' + images);
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.log('❌ 抓取失败：' + error.message);
    console.log('');
    console.log('可能原因：');
    console.log('1. 链接已过期（微信文章链接有时效性）');
    console.log('2. 需要微信登录才能访问');
    console.log('3. 网络连接问题');
    console.log('');
    console.log('建议：在微信中打开链接，确认可以访问后再尝试');
  }
}

// 从命令行获取 URL
const url = process.argv[2];

if (!url) {
  console.log('微信公众号文章抓取测试');
  console.log('');
  console.log('用法：node test-fetch.js <文章链接>');
  console.log('');
  console.log('示例：');
  console.log('  node test-fetch.js https://mp.weixin.qq.com/s/xxxxx');
  console.log('');
  process.exit(0);
}

fetchWechatArticle(url);
