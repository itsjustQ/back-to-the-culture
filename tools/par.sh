#!/bin/sh
# sh tools/par.sh easy 30 -> sweep.sh but runs all worlds in parallel
m=${1:-easy}; n=${2:-20}; d=$(mktemp -d)
i=0
for spec in "desert 0 hauler,ace,commando" "carrier 0 hauler,ace,commando" "forest 0 hauler,ace,commando" "gearhold 0 hauler,ace,commando" "worldeater 0 hauler,ace,commando" "hexmoor 0 hauler,ace,commando" "valewick 0 hauler,ace,commando" "factory 0 hauler,ace,commando" "girders 0 hauler,ace,commando" "starfield 0 hauler,ace,commando" "harlem 10 glowfist,hauler,commando" "maze 30 chompy,hauler,ace" "neocity 60 voltrunner,hauler,commando" "office 150 mike,hauler,ace" "djayz 280 djbooboo,hauler,ace" "jersey 355 dad,hauler,ace" "jls 355 dad,hauler,ace" "amazon 355 dad,djbooboo,claude"; do
  i=$((i+1)); set -- $spec; (node tools/balance.js $1 $m $2 $n $3 | head -1 > $d/$(printf %02d $i)) &
done
wait; cat $d/*; rm -r $d
