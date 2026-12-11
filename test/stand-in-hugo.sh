#!/bin/sh
# Test support, not a test: a stand-in for Hugo, put at Hugo's path. Its first
# argument says what it does.

# Waits five seconds at most, so that a run that passes no signal on still ends.
wait_for_a_signal() {
  echo "stand-in Hugo: ready"
  tenths=0
  while [ "$tenths" -lt 50 ]; do
    sleep 0.1
    tenths=$((tenths + 1))
  done
}

case "$1" in
  wait-and-name-the-signal)
    for signal in INT TERM HUP; do
      trap "echo 'stand-in Hugo: got SIG$signal'; exit 5" "$signal"
    done
    wait_for_a_signal
    ;;
  end-by-a-signal)
    kill -TERM $$
    ;;
  *)
    echo "stand-in Hugo: $*"
    exit 3
    ;;
esac
