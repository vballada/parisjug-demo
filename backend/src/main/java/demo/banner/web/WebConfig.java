package demo.banner.web;

import java.io.IOException;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

@Configuration
public class WebConfig implements WebMvcConfigurer {

	private final AdminTokenInterceptor adminTokenInterceptor;

	public WebConfig(AdminTokenInterceptor adminTokenInterceptor) {
		this.adminTokenInterceptor = adminTokenInterceptor;
	}

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(adminTokenInterceptor).addPathPatterns("/v1/**");
	}

	/** Serves the Angular build (classpath:/static). Unknown non-API paths fall back to index.html (Angular routing). */
	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		registry.addResourceHandler("/**")
			.addResourceLocations("classpath:/static/")
			// Without it a browser may keep the index.html of the previous deploy, and miss the new pages.
			.setCacheControl(CacheControl.noCache())
			.resourceChain(true)
			.addResolver(new PathResourceResolver() {
				@Override
				protected Resource getResource(String path, Resource location) throws IOException {
					Resource resource = location.createRelative(path);
					if (resource.exists() && resource.isReadable()) {
						return resource;
					}
					if (path.startsWith("v1/") || path.startsWith("actuator/") || path.contains(".")) {
						return null;
					}
					Resource index = new ClassPathResource("/static/index.html");
					return index.exists() ? index : null;
				}
			});
	}
}
