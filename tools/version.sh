#!/bin/sh
# Give the game a new version number: tools/version.sh 2.2
# Run it before every update of the website, so that every player gets the new files.
cd "$(dirname "$0")/.." || exit 1
echo "$1" | grep -Eq '^[0-9]+\.[0-9]+(\.[0-9]+)?$' || { echo "Use a number like 2.2"; exit 1; }
sed -i.bak -E "s/(<meta name=\"version\" content=\")[^\"]*/\1$1/; s/(<script src=\"js\/[a-z]+\.js)(\?v=[^\"]*)?\"/\1?v=$1\"/" index.html && rm index.html.bak
grep -c "?v=$1\"" index.html
