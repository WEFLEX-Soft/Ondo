package com.ondo.ondoback.ocr.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
public class OcrDockerRunner {

    @Value("${ocr.docker.image}")
    private String image;                  // e.g. ocr-infer:cu117

    @Value("${ocr.docker.mountHostDir}")
    private String hostMountDir;           // (현재 코드에선 사용 안 해도 됨)

    @Value("${ocr.docker.mountContainerDir}")
    private String containerMountDir;      // /input

    // ✅ 컨테이너 내부 코드 위치 기준
    @Value("${ocr.docker.workDir:/app}")
    private String workDir;                // /app

    @Value("${ocr.infer.imgSize:1536}")
    private int imgSize;

    @Value("${ocr.infer.bs:32}")
    private int bs;

    @Value("${ocr.infer.padX:0.04}")
    private double padX;

    @Value("${ocr.infer.padY:0.06}")
    private double padY;

    @Value("${ocr.infer.padMin:3}")
    private int padMin;

    public void runInferSingle(Path savedImageOnHost, String requestId) {
        // savedImageOnHost: .../runtime/uploads/<requestId>_xxx.png

        // host runtime absolute path ( .../runtime )
        String hostRuntimeAbs = savedImageOnHost.toAbsolutePath().normalize()
                .getParent()    // .../runtime/uploads
                .getParent()    // .../runtime
                .toString()
                .replace("\\", "/"); // Windows -> Docker friendly

        // container paths: /input/uploads/<filename> , /input/ocr_out
        String filename = savedImageOnHost.getFileName().toString();
        String inPath = containerMountDir + "/uploads/" + filename;
        String outPath = containerMountDir + "/ocr_out";

        List<String> cmd = new ArrayList<>();
        cmd.add("docker");
        cmd.add("run");
        cmd.add("--rm");

        // ✅ GPU 사용
//        cmd.add("--gpus");
//        cmd.add("all");

        // ✅ working dir 고정: settings/config.yaml, assets 상대경로 문제 해결
        cmd.add("-w");
        cmd.add(workDir);

        // ✅ mount runtime -> /input
        cmd.add("-v");
        cmd.add(hostRuntimeAbs + ":" + containerMountDir);

        // image
        cmd.add(image);

        // ✅ 컨테이너 내부 infer.py 직접 실행 (ENTRYPOINT에 의존 X)
        cmd.add("python3");
        cmd.add("/app/infer_single.py");

        // args
        cmd.add("-i");
        cmd.add(inPath);

        cmd.add("-o");
        cmd.add(outPath);

        cmd.add("--img_size");
        cmd.add(String.valueOf(imgSize));

        cmd.add("--bs");
        cmd.add(String.valueOf(bs));

        cmd.add("--pad_x_ratio_h");
        cmd.add(String.valueOf(padX));

        cmd.add("--pad_y_ratio_h");
        cmd.add(String.valueOf(padY));

        cmd.add("--pad_min");
        cmd.add(String.valueOf(padMin));

        cmd.add("--save_boxes");
        // 필요하면 crop도 저장
        // cmd.add("--save_crops");

        int exit;
        String logOut;
        try {
            ProcessBuilder pb = new ProcessBuilder(cmd);
            pb.redirectErrorStream(true);
            Process p = pb.start();

            logOut = readAll(p.getInputStream());
            exit = p.waitFor();
        } catch (Exception e) {
            throw new RuntimeException(
                    "OCR process start failed. requestId=" + requestId +
                            " cmd=" + String.join(" ", cmd), e);
        }

        if (exit != 0) {
            throw new RuntimeException(
                    "OCR process failed. exitCode=" + exit +
                            " requestId=" + requestId +
                            " cmd=" + String.join(" ", cmd) +
                            "\n---- OCR LOG ----\n" + logOut
            );
        }

        String head = (logOut == null) ? "" : logOut.substring(0, Math.min(300, logOut.length()));
        log.info("[OCR] ok requestId={} logHead={}", requestId, head);
    }

    private String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int r;
        while ((r = in.read(buf)) != -1) bos.write(buf, 0, r);
        return bos.toString(StandardCharsets.UTF_8);
    }
}
