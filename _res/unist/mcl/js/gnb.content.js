/* MCL-002: the desktop Publications item stays a normal link.
   Hover, focus, and ArrowDown open the submenu from cms-common.css / cms-common.js.
   The previous handler called preventDefault and slideToggle, which blocked Papers
   and wrote an inline display that overrides the header menu. */
