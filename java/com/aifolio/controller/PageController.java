package com.aifolio.controller;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
@Controller
public class PageController {
 @GetMapping({"/","/portfolio"}) public String portfolio(){return "portfolio";}
 @GetMapping("/admin/login-page") public String login(){return "login";}
 @GetMapping("/admin") public String admin(){return "admin";}
}
