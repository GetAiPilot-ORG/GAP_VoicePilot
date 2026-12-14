import { ImageResponse } from "next/og";

export const alt = "GAP VoicePilot — AI Phone Agents for Hindi, English & Hinglish Calls";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f7f6f0",
          color: "#000000",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        {/* Top Brand Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              backgroundColor: "#ffffff",
              border: "2px solid rgba(0,0,0,0.08)",
              borderRadius: "9999px",
              padding: "12px 26px",
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "9999px",
                backgroundColor: "#ff4b2f",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontSize: "18px",
                fontWeight: 800,
              }}
            >
              G
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "26px",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              <span>GAP</span>
              <span style={{ color: "#ff4b2f" }}>VoicePilot</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "#0c192c",
              color: "#d8f5a2",
              borderRadius: "9999px",
              padding: "12px 24px",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.06em",
            }}
          >
            <span>REALTIME AI TELEPHONY</span>
          </div>
        </div>

        {/* Center Editorial Display Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "22px",
            maxWidth: "1040px",
          }}
        >
          <div
            style={{
              fontSize: "74px",
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: "-0.035em",
              color: "#000000",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>AI Phone Agents Built for</span>
            <span style={{ color: "#ff4b2f" }}>Live Indian Business Calls.</span>
          </div>

          <div
            style={{
              fontSize: "26px",
              fontWeight: 400,
              lineHeight: 1.4,
              color: "rgba(0,0,0,0.72)",
              maxWidth: "880px",
            }}
          >
            Automate sales qualification, appointment booking, customer support, and outbound
            campaigns in natural Hindi, English, and Hinglish.
          </div>
        </div>

        {/* Bottom VoicePilot Signature Pastel Poster Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                backgroundColor: "#d8f5a2",
                border: "1.5px solid rgba(0,0,0,0.12)",
                borderRadius: "9999px",
                padding: "12px 24px",
                fontSize: "20px",
                fontWeight: 700,
                color: "#000000",
              }}
            >
              Hindi • English • Hinglish
            </div>
            <div
              style={{
                backgroundColor: "#eebefa",
                border: "1.5px solid rgba(0,0,0,0.12)",
                borderRadius: "9999px",
                padding: "12px 24px",
                fontSize: "20px",
                fontWeight: 700,
                color: "#000000",
              }}
            >
              Live Call Transfer
            </div>
            <div
              style={{
                backgroundColor: "#b2f2bb",
                border: "1.5px solid rgba(0,0,0,0.12)",
                borderRadius: "9999px",
                padding: "12px 24px",
                fontSize: "20px",
                fontWeight: 700,
                color: "#000000",
              }}
            >
              Inbound & Outbound
            </div>
          </div>

          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "rgba(0,0,0,0.65)",
            }}
          >
            voice.getaipilot.online
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
