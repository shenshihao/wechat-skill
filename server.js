#!/usr/bin/env node
/**
 * 微信公众号抓取 MCP Server
 * 可在 Claude Desktop 中直接使用
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require('@modelcontextprotocol/sdk/types.js');
const axios = require('axios');
const cheerio = require('cheerio');

// 创建 Server 实例
const server = new Server(
  {
    name: 'wechat-skill',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// 工具列表
const TOOLS = [
  {
    name: 'fetch_wechat_article',
    description: '抓取微信公众号文章内容，包括标题、作者、发布时间、正文内容和图片',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: '微信公众号文章 URL (格式：https://mp.weixin.qq.com/s/xxx)',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'search_wechat_articles',
    description: '搜索微信公众号文章（通过搜狗微信搜索）',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: {
          type: 'string',
          description: '搜索关键词',
        },
        limit: {
          type: 'number',
          description: '返回结果数量限制',
          default: 10,
        },
      },
      required: ['keyword'],
    },
  },
  {
    name: 'get_account_info',
    description: '获取微信公众号基本信息',
    inputSchema: {
      type: 'object',
      properties: {
        account_name: {
          type: 'string',
          description: '公众号名称或 ID',
        },
      },
      required: ['account_name'],
    },
  },
];

// 处理列出工具请求
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

// 处理工具调用请求
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'fetch_wechat_article':
        return await fetchWechatArticle(args.url);
      
      case 'search_wechat_articles':
        return await searchWechatArticles(args.keyword, args.limit || 10);
      
      case 'get_account_info':
        return await getAccountInfo(args.account_name);
      
      default:
        throw new Error(`未知工具：${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `执行失败：${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * 抓取微信公众号文章
 */
async function fetchWechatArticle(url) {
  // 验证 URL 格式
  if (!url.includes('mp.weixin.qq.com')) {
    throw new Error('无效的微信公众号 URL，必须是 mp.weixin.qq.com 域名');
  }

  const headers = {
    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    'Referer': 'https://mp.weixin.qq.com/',
  };

  const response = await axios.get(url, { headers, timeout: 30000 });
  const $ = cheerio.load(response.data);

  // 提取标题
  const title = $('#activity-name').text().trim() || $('title').text().trim();
  
  // 提取作者/公众号名称
  const author = $('.rich_media_meta_nickname').text().trim() || 
                 $('.profile_nickname').text().trim() ||
                 $('meta[property="og:author"]').attr('content') || '';
  
  // 提取发布时间
  const publishTime = $('em[id="publish_time"]').text().trim() ||
                      $('.rich_media_meta_text').text().trim() ||
                      $('meta[property="article:published_time"]').attr('content') || '';
  
  // 提取正文内容（保留 HTML 结构以便处理图片）
  const contentHtml = $('.rich_media_content').html() || '';
  const contentText = $('.rich_media_content').text().trim();
  
  // 提取摘要
  const description = $('meta[property="og:description"]').attr('content') || '';
  
  // 提取封面图
  const coverImage = $('meta[property="og:image"]').attr('content') || '';
  
  // 提取所有图片（包括 GIF）
  const images = [];
  const gifs = [];
  $('.rich_media_content img').each((i, img) => {
    const src = $(img).attr('data-src') || $(img).attr('src');
    if (src && src.startsWith('http')) {
      images.push(src);
      // 检查是否是 GIF
      if (src.toLowerCase().includes('.gif') || src.includes('wx_img_type=1')) {
        gifs.push(src);
      }
    }
  });
  
  // 同时检查 video 标签（有些 GIF 用 video 标签）
  $('.rich_media_content video').each((i, video) => {
    const src = $(video).attr('src') || $(video).find('source').attr('src');
    if (src && src.startsWith('http')) {
      gifs.push(src);
    }
  });

  // 格式化输出
  const result = {
    title,
    author,
    publish_time: publishTime,
    description,
    cover_image: coverImage,
    content: contentText.substring(0, 2000) + (contentText.length > 2000 ? '...' : ''),
    images_count: images.length,
    gifs_count: gifs.length,
    images: images.slice(0, 5), // 最多返回 5 张图片
    gifs: gifs.slice(0, 10), // 返回所有 GIF
    url,
  };

  // 构建输出文本
  let outputText = `## 📄 微信公众号文章

**标题:** ${title || '无标题'}

**公众号:** ${author || '未知'}

**发布时间:** ${publishTime || '未知'}

**摘要:** ${description || '无摘要'}

**正文内容:**
${contentText || '无法提取内容'}

**图片统计:**
- 总图片数：${images.length}
- GIF 动图数：${gifs.length}
`;

  // 如果有 GIF，单独列出
  if (gifs.length > 0) {
    outputText += '\n**GIF 动图列表:**\n';
    gifs.forEach((gif, i) => {
      outputText += `${i + 1}. ${gif}\n`;
    });
  }

  // 列出前 5 张图片
  if (images.length > 0) {
    outputText += '\n**图片列表 (前 5 张):**\n';
    images.slice(0, 5).forEach((img, i) => {
      outputText += `${i + 1}. ${img}\n`;
    });
  }

  outputText += `\n**原文链接:** ${url}
`;

  return {
    content: [
      {
        type: 'text',
        text: outputText,
      },
    ],
  };
}

/**
 * 搜索微信公众号文章
 */
async function searchWechatArticles(keyword, limit) {
  // 使用搜狗微信搜索（需要处理反爬）
  const searchUrl = `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(keyword)}`;
  
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9',
  };

  try {
    const response = await axios.get(searchUrl, { headers, timeout: 30000 });
    const $ = cheerio.load(response.data);
    
    const results = [];
    $('.result-list .fb-list-item').each((i, item) => {
      if (i >= limit) return false;
      
      const title = $(item).find('.txt-box h3 a').text().trim();
      const url = $(item).find('.txt-box h3 a').attr('href');
      const account = $(item).find('.account-row .account').text().trim();
      const time = $(item).find('.time').text().trim();
      
      if (title && url) {
        results.push({ title, url, account, time });
      }
    });

    return {
      content: [
        {
          type: 'text',
          text: `## 🔍 搜索结果：${keyword}

共找到 ${results.length} 篇文章

${results.map((r, i) => `
### ${i + 1}. ${r.title}
**公众号:** ${r.account}
**时间:** ${r.time}
**链接:** ${r.url}
`).join('\n')}
`,
        },
      ],
    };
  } catch (error) {
    // 搜狗搜索有反爬，返回友好提示
    return {
      content: [
        {
          type: 'text',
          text: `⚠️ 搜索功能暂时不可用（搜狗微信搜索有反爬限制）

您可以直接提供微信公众号文章链接，我来帮您抓取内容。

或者使用以下替代方案：
1. 在微信中打开文章，复制链接
2. 使用新榜 (newrank.cn) 等第三方平台搜索
`,
        },
      ],
    };
  }
}

/**
 * 获取公众号基本信息
 */
async function getAccountInfo(accountName) {
  // 通过搜狗微信搜索获取公众号信息
  const searchUrl = `https://weixin.sogou.com/weixin?type=1&query=${encodeURIComponent(accountName)}`;
  
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  };

  try {
    const response = await axios.get(searchUrl, { headers, timeout: 30000 });
    const $ = cheerio.load(response.data);
    
    const account = $('.info-listing .tit-info').first();
    const name = account.find('.tit').text().trim();
    const weixinId = account.find('.wx-info').text().trim();
    const intro = account.find('.info').text().trim();
    
    return {
      content: [
        {
          type: 'text',
          text: `## 📱 公众号信息

**名称:** ${name || accountName}
**微信号:** ${weixinId || '未知'}
**简介:** ${intro || '无简介'}

*注：信息可能不完整，建议直接在微信中搜索该公众号*
`,
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `⚠️ 获取公众号信息失败：${error.message}

建议直接在微信中搜索"${accountName}"获取更多信息。
`,
        },
      ],
    };
  }
}

// 启动服务器
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('微信公众号抓取 MCP Server 已启动');
}

main().catch((error) => {
  console.error('启动失败:', error);
  process.exit(1);
});
