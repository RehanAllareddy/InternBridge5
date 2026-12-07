import React from 'react';

export default function UserAvatar({ user, size = 28, className = '' }) {
  const style = { width: size, height: size };
  if (user?.photoURL) {
    return <img src={user.photoURL} alt="" style={style} referrerPolicy="no-referrer" className={`rounded-full object-cover ring-1 ring-white/30 ${className}`} />;
  }
  const letter = (user?.displayName || user?.email || 'U')[0].toUpperCase();
  return (
    <span style={{ ...style, fontSize: size * 0.42 }} className={`inline-flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 font-semibold text-white ${className}`}>
      {letter}
    </span>
  );
}
