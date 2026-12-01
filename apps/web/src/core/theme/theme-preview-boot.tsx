'use client'

import { useRef } from 'react'
import { lightColors } from './tokens'

// Runs while the initial document is parsed. Client route transitions use the
// companion ThemePreviewSync instead of trying to execute a second script tag.
const BOOT_SCRIPT = `(function(){
try{
var query=new URLSearchParams(location.search).get('theme');
if(query==='light'||query==='dark')sessionStorage.setItem('tides-theme-preview',query);
var theme=sessionStorage.getItem('tides-theme-preview');
if(theme!=='light')return;
document.documentElement.setAttribute('data-tides-theme','light');
var syncMeta=function(){
var themeColor=document.querySelector('meta[name="theme-color"]');
var colorScheme=document.querySelector('meta[name="color-scheme"]');
if(themeColor)themeColor.setAttribute('content','${lightColors.background.base}');
if(colorScheme)colorScheme.setAttribute('content','light');
};
syncMeta();
document.addEventListener('DOMContentLoaded',syncMeta,{once:true});
}catch(e){}
})()`

const isBrowser = typeof window !== 'undefined'
let documentHasBooted = false

export const ThemePreviewBoot = () => {
  const isBootingDocument = useRef(!isBrowser || !documentHasBooted).current
  if (isBrowser) documentHasBooted = true

  return process.env.NODE_ENV === 'development' && isBootingDocument
    ? <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
    : null
}
