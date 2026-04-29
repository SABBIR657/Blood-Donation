import { useState } from "react";

function initials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}
function formatDate(d) {
  if (!d) return "Never donated";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function daysUntil(dateStr) {
  if (!dateStr) return 0;
  return Math.max(0, Math.ceil((new Date(dateStr) - new Date()) / 86400000));
}

export default function DonorCard({ donor }) {
  const days = daysUntil(donor.availableFrom);
  const [copied, setCopied] = useState(false);

  const copyNumber = () => {
    navigator.clipboard.writeText(donor.contactNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const address = [
    donor.address?.upazila,
    donor.address?.district,
    donor.address?.division,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="donor-card">
      <div className="donor-card-top">
        {donor.profilePhoto ? (
          <img
            src={donor.profilePhoto}
            alt={donor.name}
            className="donor-avatar"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div className="donor-avatar">{initials(donor.name)}</div>
        )}
        <div style={{ flex: 1 }}>
          <div className="donor-name">{donor.name}</div>
          <div className="donor-sub">
            {donor.address?.district},{" "}
            {donor.address?.division?.replace(" Division", "")}
          </div>
        </div>
        <div className="blood-badge">{donor.bloodGroup}</div>
      </div>

      <div className="donor-info">
        <div className="donor-info-row">
          <span className="donor-info-icon">📍</span>
          <span>{address}</span>
        </div>
        <div className="donor-info-row">
          <span className="donor-info-icon">🗓</span>
          <span>Last donated: {formatDate(donor.lastDonationDate)}</span>
        </div>
      </div>

      {/* Contact + Copy */}
      <div className="donor-contact-row">
        <span>📞 {donor.contactNumber}</span>
        <button className="copy-btn" onClick={copyNumber}>
          {copied ? "✓ Copied!" : "Copy"}
        </button>
      </div>

      <div className="donor-footer">
        <span className={`avail-badge ${donor.isAvailable ? "yes" : "no"}`}>
          {donor.isAvailable
            ? "✓ Available"
            : days > 0
              ? `Available in ${days}d`
              : "Unavailable"}
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {donor.isVerified && (
            <span className="verified-badge">✓ Verified</span>
          )}
          {donor.donationCount > 0 && (
            <span className="donate-count">🩸 ×{donor.donationCount}</span>
          )}
        </div>
      </div>
    </div>
  );
}
