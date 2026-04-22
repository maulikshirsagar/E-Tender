package com.etender.config;

import com.etender.entity.Role;
import com.etender.entity.User;
import com.etender.repository.RoleRepository;
import com.etender.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Runs on every startup.
 * Seeds roles and default users if they do not already exist.
 * Uses BCryptPasswordEncoder directly — no hardcoded hashes needed.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository  roleRepository;
    private final UserRepository  userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        // ---- Seed Roles ----
        Role adminRole = seedRole("ADMIN");
        Role userRole  = seedRole("USER");

        // ---- Seed Admin User ----
        if (!userRepository.existsByEmail("admin@etender.com")) {
            User admin = User.builder()
                    .fullName("System Administrator")
                    .email("admin@etender.com")
                    .mobile("9000000001")
                    .password(passwordEncoder.encode("Admin@123"))
                    .organizationName("Government Procurement Dept")
                    .role(adminRole)
                    .status(User.UserStatus.ACTIVE)
                    .build();
            userRepository.save(admin);
            log.info("✅ Default admin user created: admin@etender.com / Admin@123");
        }

        // ---- Seed Supplier User ----
        if (!userRepository.existsByEmail("supplier@etender.com")) {
            User supplier = User.builder()
                    .fullName("Rajesh Kumar")
                    .email("supplier@etender.com")
                    .mobile("9000000002")
                    .password(passwordEncoder.encode("User@123"))
                    .organizationName("Kumar Constructions Pvt. Ltd.")
                    .role(userRole)
                    .status(User.UserStatus.ACTIVE)
                    .build();
            userRepository.save(supplier);
            log.info("✅ Default supplier user created: supplier@etender.com / User@123");
        }
    }

    private Role seedRole(String name) {
        return roleRepository.findByName(name).orElseGet(() -> {
            Role role = new Role();
            role.setName(name);
            Role saved = roleRepository.save(role);
            log.info("✅ Role created: {}", name);
            return saved;
        });
    }
}
