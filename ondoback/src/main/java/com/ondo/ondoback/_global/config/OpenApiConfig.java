package com.ondo.ondoback._global.config;

import com.ondo.ondoback._global.common.constant.ApiPath;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    public static final String SECURITY_SCHEME_NAME = "JWT";

    /**
     * 1) 문서 기본 정보 + 2) Authorization: Bearer {token} 헤더 설정
     */
    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .addServersItem(new Server().url("https://i14a604.p.ssafy.io").description("Production"))
                .addServersItem(new Server().url("http://localhost:8080").description("Local"))
                .info(new Info()
                        .title("Ondo API")
                        .description("API 문서")
                        .version("v1"))
                .addSecurityItem(new SecurityRequirement().addList(SECURITY_SCHEME_NAME))
                .components(new Components().addSecuritySchemes(
                        SECURITY_SCHEME_NAME,
                        new SecurityScheme()
                                .name("Authorization")
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                ));
    }


    // 공통/인증 API 그룹
    @Bean
    public GroupedOpenApi commonApi() {
        return GroupedOpenApi.builder()
                .group("1. COMMON API")
                .pathsToMatch(
                        ApiPath.PATH + "/auth/**",
                        ApiPath.PATH + "/members/**"
                )
                .build();
    }

    // 교사 전용 API 그룹
    @Bean
    public GroupedOpenApi teacherApi() {
        return GroupedOpenApi.builder()
                .group("2. TEACHER API") // 드롭다운에 표시될 이름
                .pathsToMatch(
                        ApiPath.PATH + "/classrooms/**",
                        ApiPath.PATH + "/students/**",
                        ApiPath.PATH + "/diaries/**",
                        ApiPath.PATH + "/dashboard/teacher/**",
                        ApiPath.PATH + "/obsLog/**",
                        ApiPath.PATH + "/class-schedules/**",
                        ApiPath.PATH + "/notices/**"
                )
                .pathsToExclude(
                        ApiPath.PATH + "/students/me/**",
                        ApiPath.PATH + "/diaries/me/**",
                        ApiPath.PATH + "/notices/parent/**",
                        ApiPath.PATH + "/class-schedules/parent/**"

                )
                .build();
    }

    // 학생 전용 API 그룹
    @Bean
    public GroupedOpenApi studentApi() {
        return GroupedOpenApi.builder()
                .group("3. STUDENT API")
                .pathsToMatch(
                        ApiPath.PATH + "/students/me/**",
                        ApiPath.PATH + "/diaries/me/**",
                        ApiPath.PATH + "/dashboard/student/**"
                )
                .build();
    }

    // 학부모 전용 API 그룹
    @Bean
    public GroupedOpenApi parentApi() {
        return GroupedOpenApi.builder()
                .group("4. PARENT API")
                .pathsToMatch(
                        ApiPath.PATH + "/familyRelation",
                        ApiPath.PATH + "/dashboard/parent/**",
                        ApiPath.PATH + "/notices/parent/**",
                        ApiPath.PATH + "/class-schedules/parent/**"
                )
                .build();
    }

    @Bean
    public GroupedOpenApi anotherApi() {
        return GroupedOpenApi.builder()
                .group("5. 미팅 및 ocr API")
                // 기존 권한 그룹에서 사용하는 경로를 제외(! 패키지/경로)하거나,
                // 그냥 전체를 보여주는 그룹을 하나 더 둡니다.
                .pathsToMatch("/api/**")
                .pathsToExclude(
                        ApiPath.PATH + "/familyRelation",
                        ApiPath.PATH + "/dashboard/parent/**",
                        ApiPath.PATH + "/notices/parent/**",

                        ApiPath.PATH + "/students/me/**",
                        ApiPath.PATH + "/diaries/me/**",
                        ApiPath.PATH + "/dashboard/student/**",

                        ApiPath.PATH + "/classrooms/**",
                        ApiPath.PATH + "/students/**",
                        ApiPath.PATH + "/diaries/**",
                        ApiPath.PATH + "/dashboard/teacher/**",
                        ApiPath.PATH + "/obsLog/**",
                        ApiPath.PATH + "/notices/**",

                        ApiPath.PATH + "/auth/**",
                        ApiPath.PATH + "/members/**"

                )
                .build();
    }
}
