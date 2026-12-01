import { useCallback, useEffect, useRef, useState } from 'react';

const INITIAL = { status: 'idle', coords: null, error: '' };
const GOOD_ENOUGH_METERS = 30; // stop early once the fix is this tight
const MAX_WAIT_MS = 20000; // otherwise keep the best fix seen within this window

export default function useGeolocation() {
  const [state, setState] = useState(INITIAL);
  const watchId = useRef(null);
  const timerId = useRef(null);
  const best = useRef(null);

  const stopWatching = useCallback(() => {
    if (watchId.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
    }
    watchId.current = null;
    if (timerId.current) clearTimeout(timerId.current);
    timerId.current = null;
  }, []);

  useEffect(() => stopWatching, [stopWatching]);

  const request = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setState({
        status: 'unsupported',
        coords: null,
        error: 'This browser cannot share GPS. Enter your highway and mile marker instead.',
      });
      return;
    }

    stopWatching();
    best.current = null;
    setState({ status: 'locating', coords: null, error: '' });

    const finish = () => {
      stopWatching();
      if (best.current) {
        setState({ status: 'success', coords: best.current, error: '' });
      }
    };

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const reading = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
        };
        // Keep only the tightest reading seen so far.
        if (!best.current || reading.accuracy <= best.current.accuracy) {
          best.current = reading;
          setState({ status: 'locating', coords: reading, error: '' });
        }
        if (reading.accuracy <= GOOD_ENOUGH_METERS) finish();
      },
      (err) => {
        if (best.current) {
          finish();
          return;
        }
        stopWatching();
        let message = 'We could not read your GPS. Enter your highway and mile marker instead.';
        if (err.code === 1) {
          message =
            'Location permission was blocked. Allow location for this site in your browser (and in Windows or phone location settings), or enter your highway and mile marker below.';
        } else if (err.code === 3) {
          message = 'GPS took too long to respond. Try again, or enter your highway and mile marker below.';
        }
        setState({ status: err.code === 1 ? 'denied' : 'error', coords: null, error: message });
      },
      { enableHighAccuracy: true, timeout: MAX_WAIT_MS, maximumAge: 0 }
    );

    timerId.current = setTimeout(() => {
      if (best.current) {
        finish();
      } else {
        stopWatching();
        setState({
          status: 'error',
          coords: null,
          error: 'We could not get a GPS fix. Try again outdoors, or enter your highway and mile marker below.',
        });
      }
    }, MAX_WAIT_MS);
  }, [stopWatching]);

  const reset = useCallback(() => {
    stopWatching();
    best.current = null;
    setState(INITIAL);
  }, [stopWatching]);

  return { ...state, request, reset };
}
