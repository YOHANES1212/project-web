document.addEventListener("DOMContentLoaded", () => {
  const members = {
    ades: { name:"Ades", initial:"A", className:"profile-orange" },
    michael: { name:"Michael", initial:"M", className:"profile-blue" },
    roby: { name:"Roby", initial:"R", className:"profile-green" },
    yohanes: { name:"Yohanes", initial:"Y", className:"profile-pink" },
    dilan: { name:"Dilan", initial:"D", className:"profile-yellow" }
  };

  const key = new URLSearchParams(window.location.search).get("member") || "ades";
  const member = members[key] || members.ades;

  document.title = `${member.name} — Student Portfolio`;

  const setText = (selector, text) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = text;
  };

  setText("[data-member-name]", member.name);
  setText("[data-member-initial]", member.initial);

  const profile = document.querySelector("[data-member-profile]");
  if (profile) profile.classList.add(member.className);
});
