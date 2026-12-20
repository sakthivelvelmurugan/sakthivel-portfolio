export const campus = {
  src: '/photos/kit-campus.jpg',
  alt: 'Main academic building at Kalaignar Karunanidhi Institute of Technology, Coimbatore'
}

export const portrait = {
  src: '/photos/sakthivel.png',
  alt: 'Sakthivel V'
}

export const intellina = {
  src: '/photos/intellina-2k26.jpg',
  alt: 'Sakthivel and his teammate receiving the RRR Coding Contest award at Intellina 2K26',
  // Use the same window on the original photo in HTML and on the 3D page.
  frame: { x: 150, y: 894, width: 1050, height: 700, sourceWidth: 1440 },
  filter: 'url(#stage-light)'
}

export function photoLink({ src, alt, frame, filter }) {
  if (frame) {
    return `<button class="photo-link" type="button" data-crop aria-haspopup="dialog">
      <span class="photo-frame" style="aspect-ratio:${frame.width}/${frame.height}">
        <img src="${src}" alt="${alt}" style="width:${100 * frame.sourceWidth / frame.width}%; left:${-100 * frame.x / frame.width}%; top:${-100 * frame.y / frame.height}%; filter:${filter}">
      </span>
    </button>`
  }
  return `<a class="photo-link" href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${alt}"><span class="sr-only">Open full image in a new tab</span></a>`
}

export function printPhoto(g, image, media, top) {
  const { x, y, width, height } = media.frame || { x: 0, y: 0, width: image.width, height: image.height }
  const scale = Math.min(432 / width, (661 - top) / height)
  g.save()
  if (media.filter) g.filter = media.filter
  g.drawImage(image, x, y, width, height, (512 - width * scale) / 2, top, width * scale, height * scale)
  g.restore()
}
