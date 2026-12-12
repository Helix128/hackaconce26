#!/usr/bin/env sh
# Genera los cuatro clips propios de la demo (gráficos simples, sin personas ni voces).
# Uso: sh demo/private/make-clips.sh   (requiere ffmpeg con libvpx-vp9 y drawtext)
# Luego: sha256sum demo/private/clips/*.webm  -> copiar a demo/catalog/fixtures.ts como sha256:<hex>
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)/clips"
FONT="${FONT:-$(fc-match -f '%{file}' 'DejaVu Sans:bold' 2>/dev/null || echo /usr/share/fonts/TTF/DejaVuSans-Bold.ttf)}"
mkdir -p "$DIR"

enc() { # $1 = nombre, $2 = color de fondo, $3 = filtros
  ffmpeg -hide_banner -loglevel error -y \
    -f lavfi -i "color=c=$2:s=640x360:r=24:d=20" \
    -vf "$3" -an -c:v libvpx-vp9 -b:v 150k -deadline good -cpu-used 4 -row-mt 0 -threads 1 \
    -fflags +bitexact -flags:v +bitexact -map_metadata -1 \
    "$DIR/$1.webm"
}
T="fontfile=$FONT"

# Dinosaurio (caja verde) que camina; araña de cajas + texto «araña» entre 9 y 13 s (marca m-arana).
DINO="drawbox=x=0:y=250:w=640:h=110:color=0x6b8e23:t=fill,\
drawtext=$T:text='DINO':fontsize=64:fontcolor=white:box=1:boxcolor=0x228b22:boxborderw=20:x=mod(t*28\,520):y=150,\
drawtext=$T:text='%{eif\:t\:d} s':fontsize=24:fontcolor=white:x=580:y=10"
SPIDER="drawbox=x=440:y=60:w=80:h=60:color=black:t=fill:enable='between(t,9,13)',\
drawbox=x=400:y=70:w=40:h=6:color=black:t=fill:enable='between(t,9,13)',\
drawbox=x=400:y=100:w=40:h=6:color=black:t=fill:enable='between(t,9,13)',\
drawbox=x=520:y=70:w=40:h=6:color=black:t=fill:enable='between(t,9,13)',\
drawbox=x=520:y=100:w=40:h=6:color=black:t=fill:enable='between(t,9,13)',\
drawtext=$T:text='araña':fontsize=40:fontcolor=black:x=430:y=130:enable='between(t,9,13)'"

enc dino-paseo-1 skyblue "$DINO,$SPIDER,drawtext=$T:text='Paseo de dinosaurios · edición 1':fontsize=26:fontcolor=white:x=20:y=10"
# Edición 2: otra paleta, sin araña, título distinto.
enc dino-paseo-2 0xffd27f "$DINO,drawtext=$T:text='Paseo de dinosaurios · edición 2':fontsize=26:fontcolor=0x553300:x=20:y=10,\
drawtext=$T:text='Sol':fontsize=48:fontcolor=orange:x=520:y=50"
# Huellas: cajas marrones que aparecen una a una.
enc huellas-1 0xc8a165 "drawtext=$T:text='Huellas de dinosaurio':fontsize=36:fontcolor=white:x=20:y=10,\
drawbox=x=40:y=260:w=50:h=30:color=0x4b2e05:t=fill:enable='gte(t,2)',\
drawbox=x=160:y=220:w=50:h=30:color=0x4b2e05:t=fill:enable='gte(t,5)',\
drawbox=x=280:y=260:w=50:h=30:color=0x4b2e05:t=fill:enable='gte(t,8)',\
drawbox=x=400:y=220:w=50:h=30:color=0x4b2e05:t=fill:enable='gte(t,11)',\
drawbox=x=520:y=260:w=50:h=30:color=0x4b2e05:t=fill:enable='gte(t,14)',\
drawtext=$T:text='%{eif\:t\:d} s':fontsize=24:fontcolor=white:x=580:y=330"
# Dibuja un dino: círculo (texto O) y triángulos que aparecen por pasos.
enc dibuja-dino-1 white "drawtext=$T:text='Dibuja un dinosaurio':fontsize=36:fontcolor=black:x=20:y=10,\
drawtext=$T:text='1. Un círculo grande':fontsize=28:fontcolor=navy:x=20:y=80:enable='gte(t,1)',\
drawbox=x=220:y=150:w=180:h=120:color=navy:t=6:enable='gte(t,4)',\
drawtext=$T:text='2. Una cabeza':fontsize=28:fontcolor=navy:x=20:y=80:box=1:boxcolor=white:enable='gte(t,8)',\
drawbox=x=400:y=110:w=70:h=60:color=navy:t=6:enable='gte(t,10)',\
drawtext=$T:text='3. Patas y cola':fontsize=28:fontcolor=navy:x=20:y=80:box=1:boxcolor=white:enable='gte(t,14)',\
drawbox=x=240:y=270:w=20:h=50:color=navy:t=fill:enable='gte(t,15)',\
drawbox=x=360:y=270:w=20:h=50:color=navy:t=fill:enable='gte(t,15)',\
drawbox=x=150:y=200:w=70:h=12:color=navy:t=fill:enable='gte(t,17)'"

ls -l "$DIR"
sha256sum "$DIR"/*.webm
