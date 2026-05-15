const { promises: fs } = require('fs');
const path = require('path');
const Sharp = require('sharp');
const terser = require('terser');
const CleanCSS = require('clean-css');
const htmlMinifier = require('html-minifier');

const rootDir = __dirname;
const distDir = path.join(rootDir, 'dist');

const config = {
  imageQuality: 75,
  maxImageWidth: 1200,
};

async function ensureDir(dir) {
  try { await fs.mkdir(dir, { recursive: true }); } catch (e) {}
}

async function copyFile(src, dest) {
  await ensureDir(path.dirname(dest));
  await fs.copyFile(src, dest);
}

async function copyDir(src, dest, exclude = []) {
  await ensureDir(dest);
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    if (exclude.includes(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath, exclude);
    } else {
      await copyFile(srcPath, destPath);
    }
  }
}

async function convertToWebP(src, dest) {
  try {
    await ensureDir(path.dirname(dest));
    await Sharp(src)
      .resize(config.maxImageWidth, null, { withoutEnlargement: true })
      .webp({ quality: config.imageQuality })
      .toFile(dest);
    console.log(`  ✓ WebP: ${path.basename(src)}`);
    const orig = (await fs.stat(src)).size;
    const conv = (await fs.stat(dest)).size;
    const saved = ((1 - conv / orig) * 100).toFixed(1);
    console.log(`    Saved ${saved}% (${(orig/1024).toFixed(0)}KB → ${(conv/1024).toFixed(0)}KB)`);
    return true;
  } catch (err) {
    console.error(`  ✗ Failed: ${path.basename(src)} - ${err.message}`);
    return false;
  }
}

async function processImages(dir) {
  const exts = ['.jpg', '.jpeg', '.png', '.gif'];
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch (e) { return; }
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await processImages(fullPath);
    } else if (exts.includes(path.extname(entry.name).toLowerCase())) {
      const stat = await fs.stat(fullPath);
      if (stat.size > 200000) {
        const webpPath = fullPath.replace(/\.(jpg|jpeg|png|gif)$/i, '.webp');
        await convertToWebP(fullPath, webpPath);
        await fs.unlink(fullPath);
        console.log(`    Removed original: ${path.basename(fullPath)}`);
      }
    }
  }
}

async function minifyCssFile(src, dest) {
  try {
    const content = await fs.readFile(src, 'utf-8');
    const result = new CleanCSS({ level: 2 }).minify(content);
    await fs.writeFile(dest, result.styles);
    const saved = ((content.length - result.styles.length) / content.length * 100).toFixed(1);
    console.log(`  ✓ CSS: ${path.basename(src)} (saved ${saved}%)`);
    return true;
  } catch (err) {
    console.error(`  ✗ CSS Failed: ${path.basename(src)} - ${err.message}`);
    return false;
  }
}

async function minifyJsFile(src, dest) {
  try {
    const content = await fs.readFile(src, 'utf-8');
    const result = await terser.minify(content, {
      compress: { drop_console: true },
      mangle: true,
      format: { comments: false }
    });
    if (result.error) throw result.error;
    await fs.writeFile(dest, result.code);
    const saved = ((content.length - result.code.length) / content.length * 100).toFixed(1);
    console.log(`  ✓ JS: ${path.basename(src)} (saved ${saved}%)`);
    return true;
  } catch (err) {
    console.error(`  ✗ JS Failed: ${path.basename(src)} - ${err.message}`);
    return false;
  }
}

async function build() {
  console.log('🚀 Starting production build...\n');
  
  console.log('📁 Cleaning dist folder...');
  try { await fs.rm(distDir, { recursive: true, force: true }); } catch (e) {}
  await ensureDir(distDir);
  
  console.log('\n📦 Copying static files...');
  await copyDir(rootDir, distDir, [
    'node_modules', 'dist', 'scripts', 'enterprise-lms',
    '.git', 'package.json', 'package-lock.json', 'build.cjs',
    'SokarSite.zip'
  ]);
  
  console.log('\n🖼️  Optimizing images to WebP...');
  await processImages(path.join(distDir, 'images'));
  await processImages(path.join(distDir, 'assets'));
  
  console.log('\n🎨 Minifying CSS...');
  const cssDir = path.join(distDir, 'css');
  try {
    const cssFiles = await fs.readdir(cssDir);
    for (const file of cssFiles) {
      if (file.endsWith('.css') && !file.endsWith('.min.css')) {
        const src = path.join(cssDir, file);
        const dest = path.join(cssDir, file.replace('.css', '.min.css'));
        await minifyCssFile(src, dest);
        await fs.unlink(src);
      }
    }
  } catch (e) {}
  
  console.log('\n⚡ Minifying JavaScript...');
  const jsDir = path.join(distDir, 'js');
  try {
    const jsFiles = await fs.readdir(jsDir);
    for (const file of jsFiles) {
      if ((file.endsWith('.js') && !file.endsWith('.min.js')) || file.endsWith('.mjs')) {
        const src = path.join(jsDir, file);
        const dest = path.join(jsDir, file.replace(/\.(js|mjs)$/, '.min.js'));
        await minifyJsFile(src, dest);
        await fs.unlink(src);
      }
    }
  } catch (e) {}
  
  console.log('\n📝 Updating HTML references for production...');
  const indexSrc = path.join(distDir, 'index.html');
  try {
    let html = await fs.readFile(indexSrc, 'utf-8');
    html = html.replace(/\.css"/g, '.min.css"')
               .replace(/\.js"/g, '.min.js"')
               .replace(/\.css'/g, ".min.css'")
               .replace(/\.js'/g, ".min.js'")
               .replace(/(src|href)=["'][^"']+\.(jpg|jpeg|png|gif)["']/gi, (m) => m.replace(/\.(jpg|jpeg|png|gif)/i, '.webp'));
    await fs.writeFile(indexSrc, html);
    console.log('  ✓ HTML references updated (CSS/JS → .min, images → .webp)');
  } catch (e) { console.error('  ✗ Failed to update HTML references:', e.message); }
  
  console.log('\n📝 Minifying HTML...');
  try {
    const content = await fs.readFile(indexSrc, 'utf-8');
    const result = htmlMinifier.minify(content, {
      removeComments: true,
      collapseWhitespace: true,
      collapseBooleanAttributes: true,
      removeAttributeQuotes: true,
      removeRedundantAttributes: true,
      useShortDoctype: true,
      removeEmptyAttributes: true,
      removeStyleLinkTypeAttributes: true,
      removeOptionalTags: true,
      minifyJS: true,
      minifyCSS: true
    });
    await fs.writeFile(indexSrc, result);
    console.log('  ✓ HTML minified');
  } catch (e) {}
  
  console.log('\n⚙️  Creating Cloudflare Pages config...');
  
  await fs.writeFile(path.join(distDir, '_redirects'), 
`# SPA Routing Fallback
/*    /index.html   200
`);
  
  await fs.writeFile(path.join(distDir, '_headers'),
`/*
  Cache-Control: public, max-age=0, must-revalidate
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  X-XSS-Protection: 1; mode=block

/*.html
  Cache-Control: public, max-age=0, must-revalidate

/*.css
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable

/*.webp
  Cache-Control: public, max-age=31536000, immutable

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/assets/video/*
  Cache-Control: public, max-age=86400
`);
  
  console.log('\n🎬 Compressing videos...');
  const videoDir = path.join(distDir, 'assets/video');
  try {
    const { execSync } = require('child_process');
    const videos = await fs.readdir(videoDir);
    for (const video of videos) {
      if (video.endsWith('.mp4')) {
        const input = path.join(videoDir, video);
        const output = path.join(videoDir, video.replace('.mp4', '-comp.mp4'));
        const sizeBefore = (await fs.stat(input)).size;
        try {
          execSync(`ffmpeg -y -i "${input}" -c:v libx264 -preset fast -crf 35 -c:a aac -b:a 32k -movflags +faststart "${output}"`, { stdio: 'pipe', timeout: 120000 });
          const sizeAfter = (await fs.stat(output)).size;
          const saved = ((1 - sizeAfter / sizeBefore) * 100).toFixed(1);
          console.log(`  ✓ ${video}: ${(sizeBefore/1024/1024).toFixed(1)}MB → ${(sizeAfter/1024/1024).toFixed(1)}MB (saved ${saved}%)`);
          await fs.unlink(input);
          await fs.rename(output, input);
        } catch (e) {
          console.error(`  ✗ ${video}: compression failed - ${e.message}`);
          try { await fs.unlink(output).catch(() => {}); } catch (e) {}
        }
      }
    }
  } catch (e) { console.log('  - No videos to compress or error:', e.message); }
  
  console.log('\n📱 Injecting mobile performance script...');
  const htmlPath = path.join(distDir, 'index.html');
  try {
    let html = await fs.readFile(htmlPath, 'utf-8');
    const perfScript = `<script>!function(){var d=document,w=window,m=w.innerWidth<768,v=d.getElementById('bgVideo');if(v){if(m){v.pause();v.removeAttribute('autoplay');v.preload='none';var p=d.createElement('div');p.style.cssText='position:absolute;inset:0;z-index:2;cursor:pointer;background:rgba(0,0,0,0.3)';p.innerHTML='<div style=\"position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:rgba(59,130,246,0.8);display:flex;align-items:center;justify-content:center\"><svg viewBox=\"0 0 24 24\" width=\"28\" fill=\"white\"><path d=\"M8 5v14l11-7z\"/></svg></div>';v.parentElement.insertBefore(p,v);p.onclick=function(){p.remove();v.load();v.play()['catch'](function(){})}}else{v.play()['catch'](function(){})}}var imgs=d.querySelectorAll('img:not([loading])');for(var i=0;i<imgs.length;i++){if(imgs[i].offsetTop>w.innerHeight+200)imgs[i].setAttribute('loading','lazy')}}();<`+'/'+`script>`;
    html = html.replace('</body>', perfScript+'</body>');
    await fs.writeFile(htmlPath, html);
    console.log('  ✓ Mobile performance script injected');
  } catch (e) { console.error('  ✗ Failed:', e.message); }
  
  console.log('\n🧹 Cleaning up unnecessary files...');
  const junkDirs = ['scripts'];
  for (const dir of junkDirs) {
    const p = path.join(distDir, dir);
    try { await fs.rm(p, { recursive: true, force: true }); console.log(`  ✓ Removed: ${dir}/`); } catch (e) {}
  }
  const junkFiles = ['.htaccess', 'SokarSite.zip'];
  for (const f of junkFiles) {
    const p = path.join(distDir, f);
    try { await fs.unlink(p); console.log(`  ✓ Removed: ${f}`); } catch (e) {}
  }
  
  console.log('\n✅ Build completed!\n');
  
  const distSize = await getDirSize(distDir);
  console.log(`📊 Total dist size: ${(distSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Original was ~107 MB`);
  
  console.log('\n📋 Cloudflare Pages Settings:');
  console.log('   Build command:  (none - static site)');
  console.log('   Output dir:     dist');
  console.log('   SPA fallback:   _redirects handles this');
}

async function getDirSize(dir) {
  let size = 0;
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        size += await getDirSize(fullPath);
      } else {
        size += (await fs.stat(fullPath)).size;
      }
    }
  } catch (e) {}
  return size;
}

build().catch(console.error);