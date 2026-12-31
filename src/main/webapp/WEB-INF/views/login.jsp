<%@ page contentType="text/html;charset=UTF-8" %><!DOCTYPE html>
<html lang="en" data-theme="midnight-purple">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AIFolio — Admin Login</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/site.css">
</head>
<body class="login-bg">
  <div class="login-glow"></div>
  <form class="login-card" method="post" action="/admin/login">
    <input type="hidden" name="${_csrf.parameterName}" value="${_csrf.token}">
    <div class="brand" style="margin-bottom:20px">
      <span class="ai-badge">AI</span>
      <span class="brand-text">AIFolio</span>
    </div>
    <h1>Welcome back</h1>
    <p class="hint-text" style="margin:6px 0 22px">Sign in to open your portfolio builder dashboard.</p>
    <label class="field-label">Username
      <input name="username" required autocomplete="username" value="admin">
    </label>
    <label class="field-label">Password
      <input name="password" required type="password" autocomplete="current-password" placeholder="Enter your password">
    </label>
    <button type="submit" class="btn-accent full" style="margin-top:18px;justify-content:center">Sign In to Studio</button>
    <p class="error-msg">${param.error != null ? 'Invalid username or password.' : ''}</p>
    <p class="success-msg">${param.logout != null ? 'Signed out successfully.' : ''}</p>
    <a class="login-back" href="/">← Back to public portfolio</a>
  </form>
</body>
</html>
