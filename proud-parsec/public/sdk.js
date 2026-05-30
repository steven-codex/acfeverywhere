(function () {
  var currentScript = document.currentScript;
  if (!currentScript) return;

  var projectId = currentScript.getAttribute("data-project-id");
  var projectToken = currentScript.getAttribute("data-project-token");
  var endpoint = currentScript.getAttribute("data-endpoint") || "/api/v1/content";
  if (!projectId && !projectToken) {
    console.warn("[ACF Everywhere] Missing project identifier (id or token) on sdk script.");
    return;
  }

  function setTextField(key, value) {
    var nodes = document.querySelectorAll('[data-acf="' + key + '"]');
    nodes.forEach(function (node) {
      node.textContent = value;
    });
  }

  function setImageField(key, value) {
    var nodes = document.querySelectorAll('[data-acf-image="' + key + '"]');
    nodes.forEach(function (node) {
      if (node instanceof HTMLImageElement) {
        node.src = value;
      } else {
        node.setAttribute("src", value);
      }
    });
  }

  function setLinkField(key, value) {
    var nodes = document.querySelectorAll('[data-acf-link="' + key + '"]');
    nodes.forEach(function (node) {
      if (node instanceof HTMLAnchorElement) {
        node.href = value;
      } else {
        node.setAttribute("href", value);
      }
    });
  }

  function applyFields(fields) {
    Object.keys(fields).forEach(function (key) {
      var value = fields[key];
      if (typeof value !== "string") return;
      setTextField(key, value);
      setImageField(key, value);
      setLinkField(key, value);
    });
  }

  var query = projectToken
    ? "token=" + encodeURIComponent(projectToken)
    : "projectId=" + encodeURIComponent(projectId);

  fetch(endpoint + "?" + query)
    .then(function (response) {
      return response.json().then(function (body) {
        return { ok: response.ok, body: body };
      });
    })
    .then(function (result) {
      if (!result.ok || !result.body.ok) {
        throw new Error(result.body.error || "Failed to load content.");
      }
      applyFields(result.body.data.fields || {});
    })
    .catch(function (error) {
      console.warn("[ACF Everywhere] SDK apply failed:", error.message);
    });
})();
