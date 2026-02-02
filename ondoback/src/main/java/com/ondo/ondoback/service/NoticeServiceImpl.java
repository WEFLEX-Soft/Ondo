package com.ondo.ondoback.service;

import com.ondo.ondoback.domain.Member;
import com.ondo.ondoback.domain.Notice;
import com.ondo.ondoback.dto.request.NoticeRequest;
import com.ondo.ondoback.dto.response.NoticeResponse;
import com.ondo.ondoback.repository.MemberRepository;
import com.ondo.ondoback.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class NoticeServiceImpl implements NoticeService {

    private final NoticeRepository noticeRepository;
    private final MemberRepository memberRepository;

    @Override
    public void createNotice(Long teacherId, NoticeRequest request) {
        Member teacher = memberRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("교사 없음"));

        Notice notice = Notice.of(
                request.getText(),
                request.getNoticeDate(),
                teacher
        );

        noticeRepository.save(notice);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NoticeResponse> getAllNotices() {
        return noticeRepository.findAllByOrderByNoticeDateDesc()
                .stream()
                .map(NoticeResponse::from)
                .toList();
    }

    @Override
    public void updateNotice(Long noticeId, NoticeRequest request) {
        Notice notice = noticeRepository.findById(noticeId)
                .orElseThrow(() -> new IllegalArgumentException("알림장 없음"));

        notice.update(request.getText(), request.getNoticeDate());
    }

    @Override
    public void deleteNotice(Long noticeId) {
        noticeRepository.deleteById(noticeId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NoticeResponse> getRecentNotices() {
        return noticeRepository.findTop5ByOrderByNoticeDateDesc()
                .stream()
                .map(NoticeResponse::from)
                .toList();
    }
}
