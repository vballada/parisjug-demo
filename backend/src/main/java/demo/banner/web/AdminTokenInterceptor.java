package demo.banner.web;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/** Writes on the API (POST, PUT, DELETE) are reserved to the admin: "Authorization: Bearer <ADMIN_TOKEN>". */
@Component
public class AdminTokenInterceptor implements HandlerInterceptor {

	private final String adminToken;

	public AdminTokenInterceptor(@Value("${app.admin-token:}") String adminToken) {
		this.adminToken = adminToken;
	}

	@Override
	public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
		if (HttpMethod.GET.matches(request.getMethod()) || HttpMethod.OPTIONS.matches(request.getMethod())) {
			return true;
		}
		if (isAdmin(request.getHeader("Authorization"))) {
			return true;
		}
		response.setStatus(HttpServletResponse.SC_FORBIDDEN);
		return false;
	}

	private boolean isAdmin(String authorization) {
		if (adminToken.isBlank() || authorization == null || !authorization.startsWith("Bearer ")) {
			return false;
		}
		byte[] given = authorization.substring("Bearer ".length()).getBytes(StandardCharsets.UTF_8);
		return MessageDigest.isEqual(given, adminToken.getBytes(StandardCharsets.UTF_8));
	}
}
