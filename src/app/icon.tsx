import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F3F7FB",
          borderRadius: 16,
        }}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 18L22 13V42L32 48V58L12 46.5V18Z" fill="#0F2342" />
          <path d="M52 18L42 13V42L32 48V58L52 46.5V18Z" fill="#7A8999" />
          <path
            d="M32 6L52 15.5L32 25L12 15.5L32 6Z"
            fill="#0F2342"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M22 20.5V27.5C22 30.2 26.5 32.5 32 32.5C37.5 32.5 42 30.2 42 27.5V20.5L32 25.2L22 20.5Z"
            fill="#0F2342"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M47 18V29"
            stroke="#2563EB"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="47" cy="30.5" r="2.5" fill="#2563EB" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
