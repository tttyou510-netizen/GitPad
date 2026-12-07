package com.gitpad.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping(value = {
            "/{path:^(?!api$)[^\\.]*}",
            "/{path:^(?!api$)[^\\.]*}/{sub:[^\\.]*}"
    })
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}
