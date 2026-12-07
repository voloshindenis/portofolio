'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');

const mobileWidths = width => [...new Set([Math.min(width,800),Math.min(width,1200)])];
const mobilePath = (id,width) => '/assets/display/'+id+'-'+width+'.webp';
const mobileSrcset = (id,width) => mobileWidths(width).map(size=>mobilePath(id,size)+' '+size+'w').join(', ');

async function prepareMobileImages(bytes,photo,options) {
  const sharp = require('sharp');
  const images = [];
  for (const width of mobileWidths(photo.width)) {
    const data = await sharp(bytes,options).rotate().resize({width,withoutEnlargement:true})
      .withIccProfile('srgb').webp({quality:86}).toBuffer();
    images.push({file:mobilePath(photo.id,width).slice(1),data});
  }
  return images;
}

async function writeMobileImages(root,images,created) {
  await fs.mkdir(path.join(root,'assets','display'),{recursive:true});
  for (const {file,data} of images) {
    const target = path.join(root,file);
    await fs.writeFile(target,data,{flag:'wx'});
    created.push(target);
  }
}

module.exports = {mobileWidths,mobilePath,mobileSrcset,prepareMobileImages,writeMobileImages};

