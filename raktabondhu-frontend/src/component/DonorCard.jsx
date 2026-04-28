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
  return (
    <div className="donor-card">
      <div className="donor-card-top">
        {/* ── PHOTO or INITIALS AVATAR ── */}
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
          <div className="donor-sub">{donor.address?.district}</div>
        </div>
        <div className="blood-badge">{donor.bloodGroup}</div>
      </div>

      <div className="donor-info">
        <div className="donor-info-row">
          <span className="donor-info-icon">📞</span>
          <span>{donor.contactNumber}</span>
        </div>
        <div className="donor-info-row">
          <span className="donor-info-icon">📍</span>
          <span>
            {donor.address?.upazila ? `${donor.address.upazila}, ` : ""}
            {donor.address?.district}
          </span>
        </div>
        <div className="donor-info-row">
          <span className="donor-info-icon">🗓</span>
          <span>Last donated: {formatDate(donor.lastDonationDate)}</span>
        </div>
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
