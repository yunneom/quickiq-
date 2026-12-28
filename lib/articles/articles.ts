/**
 * Editorial explanation articles — the reading half of QuickIQ.
 * Each article is original long-form content (Korean body 1,800+
 * characters) linked from the home hub, the related test landing and
 * type pages, so results come with context instead of standing alone
 * as action-only screens.
 */

export interface ArticleSection {
  heading: string;
  body: string;
}

export interface ArticleCopy {
  title: string;
  description: string;
  sections: ArticleSection[];
}

export interface Article {
  slug: string;
  /** Test catalog slug this article explains. */
  relatedTest: string;
  ko: ArticleCopy;
  en: ArticleCopy;
}

export const ARTICLES: Article[] = [
  {
    "en": {
      "description": "How the four attachment styles show up in dating, and practical ways to build more secure relationship habits.",
      "sections": [
        {
          "body": "Attachment style describes how we seek reassurance and respond to conflict in close relationships. It is shaped by early experience and later relationships, so it can change. The goal is not to box yourself into one word, but to notice which situations trigger which automatic reactions.",
          "heading": "A starting point, not a label"
        },
        {
          "body": "People leaning secure can enjoy closeness without treating time apart as a threat. They raise concerns earlier, listen during conflict, and recover after disagreements. Security is less about never feeling anxious and more about being able to repair.",
          "heading": "Secure attachment"
        },
        {
          "body": "An anxious pattern often involves scanning for signs of rejection, such as a late reply. Repeated checking can push a partner away, which then increases the anxiety. Naming the feeling and making a clear, small request usually works better than accusation.",
          "heading": "Anxious attachment"
        },
        {
          "body": "Avoidant-leaning people may withdraw when emotions run high, not necessarily because they do not care, but because closeness feels overwhelming. A disorganized pattern mixes a strong wish for closeness with a strong urge to pull away, making signals hard to predict.",
          "heading": "Avoidant and disorganized patterns"
        },
        {
          "body": "Track your triggers, pause before reacting, agree on contact and cool-down time, and keep requests specific. This article and any online quiz are for self-reflection only, not a clinical diagnosis. If distress is persistent, consider a qualified professional.",
          "heading": "Moving toward security"
        }
      ],
      "title": "The Four Attachment Styles: Secure, Anxious, Avoidant, and Disorganized"
    },
    "ko": {
      "description": "안정형, 불안형, 회피형, 혼란형 애착이 연애에서 어떻게 다르게 나타나는지 설명하고, 보다 안정적인 관계 습관으로 이동하는 현실적인 방법을 정리했습니다.",
      "sections": [
        {
          "body": "애착 유형은 가까운 사람과 연결될 때 우리가 어떤 방식으로 안심을 얻고, 갈등이 생겼을 때 어떻게 반응하는지를 설명하는 하나의 틀입니다. 어린 시절의 경험뿐 아니라 이후의 연애, 우정, 직장 관계에서 반복된 경험도 지금의 반응에 영향을 줄 수 있습니다. 그래서 애착 유형은 타고난 성격표나 평생 바뀌지 않는 운명이 아닙니다. 어떤 사람은 평소에는 차분하다가 상대의 답장이 늦어질 때만 불안해지고, 어떤 사람은 다툼이 커질수록 말을 아끼며 혼자 정리하려 합니다. 중요한 것은 나를 한 단어로 규정하는 일이 아니라, 어떤 상황에서 어떤 자동 반응이 나오는지 알아차리는 것입니다. 그 패턴을 알면 상대의 행동을 곧바로 거부나 무관심으로 해석하기 전에 한 번 멈춰 다른 가능성을 살펴볼 여유가 생깁니다.",
          "heading": "애착 유형을 이해하는 출발점"
        },
        {
          "body": "안정형에 가까운 사람은 친밀함을 원하면서도 상대와 잠시 떨어져 있는 시간을 크게 위협으로 느끼지 않는 편입니다. 서운한 일이 있으면 참다가 폭발하기보다 비교적 이른 시점에 감정을 말로 전하려 하고, 상대의 설명을 들을 때도 방어만 하기보다 이해하려는 태도를 보입니다. 물론 안정형이라고 해서 질투나 불안을 전혀 느끼지 않는 것은 아닙니다. 다만 감정이 올라와도 관계 전체가 무너졌다고 단정하지 않고, 확인이 필요하면 직접 묻고, 혼자만의 시간이 필요하면 그 이유를 설명할 수 있습니다. 연애에서는 이런 예측 가능성이 큰 장점이 됩니다. 상대는 매번 눈치를 보지 않아도 되고, 갈등이 생겨도 대화로 풀 수 있다는 신뢰가 쌓이기 때문입니다. 안정성은 완벽함이 아니라 회복하는 힘에 가깝습니다.",
          "heading": "안정형: 가까움과 독립의 균형"
        },
        {
          "body": "불안형 경향이 강한 사람은 상대의 작은 변화에도 민감하게 반응할 수 있습니다. 답장이 늦거나 목소리가 평소보다 짧으면 사랑이 식은 것은 아닌지 걱정하고, 확인을 받기 위해 메시지를 여러 번 보내거나 상대의 일정을 지나치게 궁금해할 수 있습니다. 겉으로는 집착처럼 보이지만 그 안에는 관계가 끊어질지 모른다는 두려움이 자리한 경우가 많습니다. 문제는 확인을 요구할수록 상대가 부담을 느껴 거리를 두고, 그 거리가 다시 불안을 키우는 악순환이 생길 수 있다는 점입니다. 이때 도움이 되는 방법은 감정을 숨기는 것이 아니라 표현 방식을 바꾸는 것입니다. 비난 대신 지금 불안하다는 사실과 원하는 행동을 짧게 말하면, 상대도 방어보다 응답을 선택하기 쉬워집니다.",
          "heading": "불안형: 버려질까 봐 더 가까이 다가가는 패턴"
        },
        {
          "body": "회피형 경향이 있는 사람은 감정적으로 가까워지는 상황에서 부담을 느끼고, 혼자만의 공간을 확보하려 할 수 있습니다. 갈등이 생기면 대화를 미루거나 주제를 바꾸고, 속마음을 묻는 질문에 짧게 답하는 모습이 나타날 수 있습니다. 이는 상대를 사랑하지 않는다는 뜻이라기보다, 감정을 드러내는 일 자체가 익숙하지 않거나 통제력을 잃는 느낌을 피하려는 반응일 수 있습니다. 혼란형은 가까워지고 싶은 마음과 상처받을까 봐 물러나고 싶은 마음이 함께 강하게 나타나는 경우를 말합니다. 다정하게 다가갔다가 갑자기 차갑게 굴거나, 상대의 반응에 따라 감정 기복이 커질 수 있습니다. 두 경우 모두 상대에게는 예측하기 어려운 신호로 느껴지므로, 필요한 거리와 연락 방식을 말로 합의하는 과정이 특히 중요합니다.",
          "heading": "회피형과 혼란형: 거리를 두거나 크게 흔들리는 패턴"
        },
        {
          "body": "안정형으로 이동한다는 것은 불안을 없애거나 늘 독립적으로 행동하는 일이 아닙니다. 먼저 내 반응이 시작되는 순간을 기록해 보세요. 어떤 말, 어떤 시간 간격, 어떤 상황에서 마음이 급해지는지 알면 충동적으로 보내려는 메시지를 잠시 멈출 수 있습니다. 다음으로 상대에게 원하는 바를 구체적으로 요청하고, 상대가 지킬 수 있는 약속인지 함께 확인하는 연습이 필요합니다. 회피 경향이 있다면 사라지기 전에 쉬는 시간과 다시 대화할 시간을 알려 주는 것만으로도 관계의 신뢰가 크게 달라집니다. 다만 이 글과 온라인 테스트는 자기 이해를 돕는 참고 자료일 뿐, 의학적·심리학적 진단을 대신하지 않습니다. 일상생활이 힘들 만큼 불안이나 갈등이 반복된다면 자격을 갖춘 전문가와 상담하는 편이 안전합니다.",
          "heading": "안정형에 가까워지는 연습과 이 글의 한계"
        }
      ],
      "title": "애착 유형 4가지 해설: 안정·불안·회피·혼란형의 연애 패턴"
    },
    "relatedTest": "attachment",
    "slug": "attachment-styles-guide"
  },
  {
    "en": {
      "description": "Why one partner chases reassurance while the other withdraws, and how to interrupt the cycle with clearer conversations.",
      "sections": [
        {
          "body": "One partner texts repeatedly when a reply is late; the other feels pressured and goes quiet. The silence raises anxiety, the chasing increases, and both feel misunderstood. Often both are trying to protect the relationship in opposite ways.",
          "heading": "A clash of signals"
        },
        {
          "body": "Stronger demands for reassurance can feel like criticism to an avoidant-leaning partner, who withdraws further. Longer silence feels like rejection to the anxious partner, who asks harder. The original issue gets replaced by a fight about who cares more.",
          "heading": "How the loop grows"
        },
        {
          "body": "Decide in a calm moment how breaks will work: the person who needs space says why and when they will return, and the other pauses messages until then. Returning as promised teaches both partners that distance is not abandonment.",
          "heading": "Agree on safety rules first"
        },
        {
          "body": "Replace labels with experience and a small request: I feel anxious when I hear nothing; could we talk for ten minutes at ten tonight? Small, keepable agreements build trust faster than grand promises.",
          "heading": "Speak in feelings and requests"
        },
        {
          "body": "Progress means faster repair, not zero conflict. Insults, threats, or control should not be excused as attachment differences. This article is general information, not diagnosis or therapy; seek professional help if conflict harms daily life.",
          "heading": "When to look closer"
        }
      ],
      "title": "The Anxious-Avoidant Cycle: Why Pursuit and Withdrawal Feed Each Other"
    },
    "ko": {
      "description": "한쪽은 확인을 원하고 다른 쪽은 거리를 원하는 불안형·회피형 커플의 악순환 구조와, 이를 끊기 위한 대화법을 단계별로 설명합니다.",
      "sections": [
        {
          "body": "불안형과 회피형이 만났을 때 자주 생기는 장면은 이렇습니다. 한 사람은 답이 늦어지자 마음이 급해져 여러 번 연락하고, 다른 사람은 그 연락을 압박으로 느껴 휴대전화를 내려놓거나 대답을 미룹니다. 연락이 줄어들면 처음 사람은 더 불안해져 강하게 확인하려 하고, 상대는 더 깊이 물러납니다. 겉으로 보면 한쪽은 매달리고 다른 쪽은 차갑게 구는 것처럼 보이지만, 실제로는 두 사람 모두 관계를 지키려는 방식이 정반대로 나타난 것일 수 있습니다. 불안한 쪽은 연결을 확인해야 안심하고, 회피하는 쪽은 거리를 확보해야 차분해집니다. 이 차이를 모르면 서로를 이기적이거나 무책임한 사람으로 오해하기 쉽고, 작은 지연도 관계 전체에 대한 평가로 번집니다.",
          "heading": "악순환은 성격 문제가 아니라 신호의 충돌이다"
        },
        {
          "body": "이 패턴이 반복되는 이유는 각자의 행동이 상대의 두려움을 정확히 자극하기 때문입니다. 확인을 요구하는 말투가 세질수록 회피 경향의 사람은 비난받는다고 느끼고, 감정을 설명할수록 상황이 악화될 것 같아 침묵을 선택합니다. 반대로 침묵이 길어질수록 불안한 사람은 버려졌다는 해석에 가까워지고, 더 확실한 답을 얻기 위해 질문의 강도를 높입니다. 결국 대화의 주제는 원래 서운했던 일이 아니라, 누가 더 사랑하는지와 누가 먼저 양보하는지의 싸움으로 바뀝니다. 이때 어느 한쪽만 바뀌면 된다고 생각하면 해결이 어려워집니다. 추격을 멈추는 연습과 도망 대신 예고하고 쉬는 연습이 함께 필요하며, 두 사람 모두 상대의 반응 뒤에 있는 두려움을 이해하려는 태도가 중요합니다.",
          "heading": "추격과 도망이 서로를 키우는 구조"
        },
        {
          "body": "악순환을 끊는 대화는 감정이 최고조에 달했을 때 시작하면 성공하기 어렵습니다. 먼저 두 사람이 비교적 차분한 시간에, 갈등이 생겼을 때 사용할 기본 규칙을 정해 두는 편이 좋습니다. 예를 들어 한쪽이 감정이 너무 커서 쉬어야 할 때는 이유와 돌아올 시간을 짧게 알리고, 다른 쪽은 그 시간 동안 추가 메시지를 보내지 않기로 약속할 수 있습니다. 또 밤늦은 시간이나 출근 직전처럼 회복이 어려운 시간에는 중요한 대화를 미루는 규칙도 도움이 됩니다. 규칙의 목적은 한쪽을 통제하는 것이 아니라, 두 사람 모두 예측 가능한 방식으로 쉬고 다시 만날 수 있게 하는 데 있습니다. 약속을 지켰을 때 실제로 돌아와 대화를 이어 가는 경험이 쌓이면, 거리 자체가 거부의 신호로 해석되는 일이 줄어듭니다.",
          "heading": "대화를 시작하기 전에 정할 안전 규칙"
        },
        {
          "body": "대화에서는 상대를 규정하는 말보다 내 경험과 구체적인 요청을 전하는 방식이 효과적입니다. 왜 맨날 피하냐는 말은 상대를 방어하게 만들지만, 답이 없을 때 나는 버려진 것 같아 불안하고, 오늘 밤 열 시에 십 분만 이야기하면 좋겠다는 말은 응답할 여지를 남깁니다. 회피 경향의 사람도 말이 없다는 평가보다, 지금은 생각이 정리되지 않았으니 한 시간 뒤에 다시 이야기하자는 예고가 훨씬 안전하게 느껴집니다. 요청은 작고 측정 가능할수록 좋습니다. 매일 긴 통화를 요구하기보다 하루 한 번 안부를 나누는 것처럼 지킬 수 있는 약속부터 시작하세요. 상대가 약속을 지켰다면 그 사실을 인정하는 것도 중요합니다. 인정은 다음 대화를 덜 방어적으로 만드는 가장 빠른 방법 중 하나입니다.",
          "heading": "비난 대신 감정과 요청으로 말하는 법"
        },
        {
          "body": "몇 번의 대화로 오래된 반응이 완전히 사라지지는 않습니다. 중요한 것은 다툼이 없어지는지가 아니라, 다툼 뒤에 회복하는 속도와 방식이 조금씩 나아지는지입니다. 쉬는 시간을 예고하고 실제로 돌아오는지, 불안을 말로 전하되 상대를 몰아세우지 않는지, 약속이 현실적인지 함께 점검해 보세요. 반대로 한쪽만 계속 양보하거나, 모욕과 위협, 통제 같은 행동이 반복된다면 애착 유형의 차이로만 설명해서는 안 됩니다. 그런 경우에는 관계의 안전을 먼저 살펴야 합니다. 이 글은 관계 패턴을 이해하기 위한 일반 정보이며 진단이나 치료를 대신하지 않습니다. 갈등이 일상과 건강에 큰 영향을 준다면 전문가의 도움을 받는 것을 고려하세요.",
          "heading": "패턴이 바뀌지 않을 때 살펴볼 것과 한계"
        }
      ],
      "title": "불안형과 회피형의 악순환: 왜 가까워질수록 멀어지는가"
    },
    "relatedTest": "attachment",
    "slug": "anxious-avoidant-cycle"
  },
  {
    "en": {
      "description": "Words of affirmation, quality time, gifts, acts of service, and physical touch explained, with ways to translate between different styles.",
      "sections": [
        {
          "body": "The five love languages are a popular way to notice that people give and receive love differently. Treat a quiz result as a conversation starter, not a fixed identity, because needs can shift with context and relationship stage.",
          "heading": "How to use the idea"
        },
        {
          "body": "Some people feel loved through thanks, encouragement, and specific praise. Others need focused time together, such as a walk without phones. Saying I love you often may not land if shared time keeps being cancelled.",
          "heading": "Words and quality time"
        },
        {
          "body": "A thoughtful gift says you were remembered. Acts of service show care through practical help. Physical touch can bring comfort, but only with clear consent and comfort. The meaning matters more than the performance.",
          "heading": "Gifts, service, and touch"
        },
        {
          "body": "One partner may show love by handling chores while the other waits for warm words. Acknowledge the effort first, then explain what helps you feel loved in concrete terms. The task is building a shared translation, not declaring one style wrong.",
          "heading": "Common misunderstandings"
        },
        {
          "body": "Each person lists moments they felt loved, then picks one small action to try this week. Review and adjust together. This is general relationship information, not diagnosis or therapy.",
          "heading": "A small weekly practice"
        }
      ],
      "title": "The Five Love Languages: Misunderstandings and How to Align"
    },
    "ko": {
      "description": "인정하는 말, 함께하는 시간, 선물, 봉사, 스킨십이라는 다섯 가지 사랑 표현 방식을 설명하고, 연인과 표현 방식을 맞추는 방법을 소개합니다.",
      "sections": [
        {
          "body": "사랑의 5가지 언어는 사람이 사랑을 느끼고 표현하는 방식이 서로 다를 수 있다는 점을 쉽게 설명하는 대중적인 틀입니다. 어떤 사람은 따뜻한 말 한마디에 크게 위로받고, 어떤 사람은 말보다 함께 보내는 시간이나 실제 도움이 더 중요하다고 느낍니다. 이 개념의 장점은 상대를 무심한 사람으로 단정하기 전에 표현 방식의 차이를 살펴보게 한다는 데 있습니다. 다만 모든 사람을 다섯 가지 중 하나로만 나눌 수 있는 것은 아니며, 상황과 관계의 단계에 따라 원하는 표현도 달라질 수 있습니다. 따라서 테스트 결과는 정답표가 아니라 대화를 시작하는 질문으로 사용하는 편이 좋습니다. 나는 언제 가장 사랑받는다고 느끼는지, 상대는 어떤 행동을 할 때 마음을 전했다고 생각하는지 서로 확인하는 과정 자체가 핵심입니다.",
          "heading": "사랑의 언어라는 개념을 어떻게 읽을 것인가"
        },
        {
          "body": "인정하는 말을 중요하게 여기는 사람은 고맙다는 표현, 응원, 구체적인 칭찬에서 관계의 온도를 확인합니다. 반대로 무심한 말투나 반복되는 비판은 실제 의도보다 훨씬 크게 상처로 남을 수 있습니다. 함께하는 시간을 소중히 여기는 사람은 같은 공간에 있는 것만으로는 부족하다고 느낄 수 있습니다. 휴대전화를 내려놓고 눈을 맞추며 이야기를 듣거나, 짧더라도 둘만의 산책을 하는 시간이 사랑의 증거가 됩니다. 두 방식이 다르면 한쪽은 매일 사랑한다고 말하는데 다른 쪽은 왜 함께 있어 주지 않느냐고 서운해할 수 있습니다. 이때 필요한 것은 표현의 양을 무조건 늘리는 일이 아니라, 상대가 실제로 받아들이는 채널로 마음을 보내는 일입니다. 말과 시간 모두 질이 중요합니다.",
          "heading": "인정하는 말과 함께하는 시간"
        },
        {
          "body": "선물을 중요하게 여기는 사람에게 선물은 가격보다 나를 떠올렸다는 증거에 가깝습니다. 여행지에서 작은 기념품을 챙기거나 평소 좋아하던 간식을 기억해 사 오는 행동이 큰 의미가 될 수 있습니다. 봉사를 사랑으로 느끼는 사람은 집안일을 나누고, 아플 때 약을 챙기고, 바쁜 날 대신 처리해 주는 실제 도움에서 마음을 확인합니다. 스킨십을 선호하는 사람은 손을 잡거나 안아 주는 신체적 접촉을 통해 안정감을 얻습니다. 물론 스킨십은 언제나 상대의 동의와 편안함이 전제되어야 하며, 원하지 않는 접촉을 사랑의 언어로 강요해서는 안 됩니다. 세 가지 모두 겉모습만 흉내 내면 효과가 약합니다. 상대가 무엇을 필요로 하는지 관찰하고, 내 방식과 다를 수 있음을 인정할 때 표현이 제대로 닿습니다.",
          "heading": "선물, 봉사, 스킨십이 전하는 메시지"
        },
        {
          "body": "연인 사이의 서운함은 사랑의 크기보다 번역의 문제인 경우가 많습니다. 한 사람은 상대를 위해 집안일을 도맡으며 마음을 표현하는데, 상대는 따뜻한 말을 듣지 못해 사랑받지 못한다고 느낄 수 있습니다. 반대로 말은 다정하지만 약속한 시간을 자주 어기면, 함께하는 시간을 중시하는 상대에게는 그 말이 가볍게 들립니다. 이런 상황에서 서로의 노력을 부정하면 방어가 커집니다. 먼저 상대가 어떤 방식으로 마음을 전하려 했는지 인정한 뒤, 내가 더 잘 느낄 수 있는 표현을 구체적으로 알려 주는 순서가 좋습니다. 예를 들어 도와줘서 고맙고, 자기 전 십 분만 이야기하면 더 안심된다는 식입니다. 오해를 줄이는 핵심은 상대의 방식을 틀렸다고 보는 대신, 두 방식 사이의 번역표를 함께 만드는 것입니다.",
          "heading": "표현 방식이 달라서 생기는 대표적인 오해"
        },
        {
          "body": "실천 방법은 단순합니다. 각자 최근에 사랑받는다고 느낀 순간 세 가지와 서운했던 순간 한 가지를 적어 보고, 그 안에 어떤 표현이 있었는지 함께 살펴보세요. 다음으로 이번 주에 시도할 작은 행동을 한 가지씩 정합니다. 출근 전에 응원의 메시지를 보내기, 저녁 식사 중 휴대전화를 치우기, 상대가 힘들어하는 일을 하나 대신하기처럼 작고 분명한 행동이 좋습니다. 일주일 뒤에는 효과가 있었는지 솔직하게 나누고, 부담스러웠다면 조정합니다. 사랑의 언어는 상대를 조종하는 기술이 아니라 서로의 필요를 이해하는 대화 도구입니다. 이 글은 일반적인 관계 정보이며 심리 진단이나 치료를 대신하지 않습니다. 반복되는 갈등으로 일상이 힘들다면 전문가 상담을 고려할 수 있습니다.",
          "heading": "우리 커플만의 표현 방식을 맞추는 연습"
        }
      ],
      "title": "사랑의 5가지 언어 해설: 서로 다를 때 생기는 오해와 맞추는 법"
    },
    "relatedTest": "love-lang",
    "slug": "love-languages-guide"
  },
  {
    "en": {
      "description": "What the four preference axes behind the 16 personality types mean, and how to read your result without overinterpreting it.",
      "sections": [
        {
          "body": "The 16 types combine preferences on four axes. Most people use both sides depending on work, relationships, and energy. Treat the four letters as a starting point for reflection, not a verdict on career or compatibility.",
          "heading": "Preference, not destiny"
        },
        {
          "body": "Extraverted preference often means thinking out loud and gaining energy from interaction. Introverted preference often means reflecting first and recharging in quiet. Neither measures confidence or social skill.",
          "heading": "E/I: where energy returns"
        },
        {
          "body": "Sensing preference favors concrete facts and experience. Intuitive preference favors patterns and possibilities. Together they balance realism and direction; conflict often comes from answering different kinds of questions.",
          "heading": "S/N: how information is taken in"
        },
        {
          "body": "Thinking preference weighs logic and consistency first; feeling preference weighs impact on people and values. Judging preference likes plans and closure, while perceiving preference likes keeping options open. Both pairs can complement each other.",
          "heading": "T/F and J/P: deciding and living"
        },
        {
          "body": "Use your result to explain needs, not to label others or decide hiring and dating outcomes. Online tests vary in quality, so base important choices on real behavior and conversation. This is general information, not a psychological diagnosis.",
          "heading": "Use results lightly"
        }
      ],
      "title": "The Four Personality Axes: E/I, S/N, T/F, and J/P Explained"
    },
    "ko": {
      "description": "외향과 내향, 감각과 직관, 사고와 감정, 판단과 인식이라는 네 가지 축이 무엇을 뜻하는지 설명하고, 성격 유형 결과를 과장 없이 읽는 방법을 정리했습니다.",
      "sections": [
        {
          "body": "16 성격 유형 검사는 네 가지 축에서 어느 쪽을 더 자주 선호하는지를 조합해 결과를 보여 줍니다. 여기서 중요한 단어는 선호입니다. 외향형이라고 해서 혼자 있는 시간을 싫어하는 것도 아니고, 내향형이라고 해서 사람들과 어울리는 능력이 부족한 것도 아닙니다. 대부분의 사람은 양쪽 방식을 모두 사용할 수 있으며, 일과 관계와 피로도에 따라 모습이 달라집니다. 결과를 읽을 때는 내가 어떤 사람인지 단정하기보다, 어떤 상황에서 에너지가 회복되고 어떤 방식으로 정보를 받아들이며 결정을 내리는지 살펴보는 편이 유용합니다. 점수가 경계에 가깝다면 그날의 기분이나 문항 해석에 따라 결과가 바뀔 수도 있습니다. 네 글자는 자기 이해의 출발점이지, 진로와 인간관계를 결정하는 판결문이 아닙니다.",
          "heading": "네 글자보다 먼저 봐야 할 것: 선호의 방향"
        },
        {
          "body": "외향 선호가 강한 사람은 대화를 하면서 생각을 정리하고, 사람들과의 상호작용에서 활력을 얻는 경우가 많습니다. 내향 선호가 강한 사람은 먼저 혼자 생각한 뒤 말하는 편이 편하고, 조용한 시간에 에너지를 회복합니다. 이 축은 사교성이나 자신감의 크기를 재는 척도가 아닙니다. 낯선 모임에서 활발한 내향형도 있고, 친한 사람들과만 깊이 어울리는 외향형도 있습니다. 연애와 협업에서는 회복 방식의 차이를 이해하는 일이 중요합니다. 한 사람은 다툰 뒤 바로 이야기해야 풀리고, 다른 사람은 잠시 혼자 정리해야 대화가 가능합니다. 어느 쪽이 더 성숙한 것이 아니라 순서가 다를 뿐입니다. 필요한 시간을 미리 알리고 다시 만날 약속을 정하면, 차이는 갈등이 아니라 조율의 문제가 됩니다.",
          "heading": "E/I 축: 에너지의 방향과 회복 방식"
        },
        {
          "body": "감각 선호가 강한 사람은 구체적인 사실, 실제 경험, 지금 눈앞에 있는 정보를 중시하는 편입니다. 설명을 들을 때도 예시와 순서가 분명하면 이해가 빠르고, 실현 가능성을 꼼꼼히 따집니다. 직관 선호가 강한 사람은 전체 그림과 가능성, 숨은 연결을 먼저 보는 경우가 많습니다. 새로운 아이디어를 떠올리는 데 강하지만 세부 실행 단계가 지루하게 느껴질 수 있습니다. 두 방식은 서로를 보완합니다. 감각형의 현실 점검이 없으면 계획이 공중에 뜨고, 직관형의 방향 제시가 없으면 익숙한 방법만 반복할 수 있습니다. 대화에서 답답함을 느낀다면 상대가 틀렸다고 보기 전에, 지금 필요한 것이 사실 확인인지 가능성 탐색인지 구분해 보세요. 질문의 종류를 맞추는 것만으로 의사소통이 훨씬 부드러워집니다.",
          "heading": "S/N 축: 정보를 받아들이는 방식"
        },
        {
          "body": "사고 선호가 강한 사람은 결정을 내릴 때 논리와 일관성, 결과를 먼저 따지는 편이고, 감정 선호가 강한 사람은 사람에게 미칠 영향과 가치의 조화를 중요하게 봅니다. 사고형이 차갑고 감정형이 비논리적이라는 뜻은 아닙니다. 두 사람 모두 근거와 배려를 사용하지만, 설득되는 순서가 다를 수 있습니다. 판단 선호가 강한 사람은 계획과 마무리를 통해 안정감을 얻고, 인식 선호가 강한 사람은 선택지를 열어 두고 상황에 맞게 조정할 때 편안함을 느낍니다. 여행 일정이나 업무 방식에서 부딪히는 경우가 대표적입니다. 이때 한쪽의 방식을 게으름이나 융통성 없음으로 평가하면 갈등이 커집니다. 마감과 자유도를 함께 설계하는 절충안이 두 방식 모두에게 도움이 됩니다.",
          "heading": "T/F 축과 J/P 축: 결정과 생활 방식"
        },
        {
          "body": "성격 유형 결과를 가장 잘 활용하는 방법은 자신을 설명하는 언어로 쓰되, 타인을 가두는 꼬리표로 쓰지 않는 것입니다. 나는 혼자 정리할 시간이 필요하다거나, 결정 전에 사람에게 미칠 영향을 듣고 싶다는 식의 표현은 실제 대화에 도움이 됩니다. 반대로 상대의 유형만 보고 속마음을 단정하거나, 채용과 연애 가능성을 판단하는 근거로 삼는 것은 위험합니다. 온라인 검사는 문항 수와 해석 방식에 따라 결과가 달라질 수 있고, 과학적 타당성에 대한 논의도 계속되고 있습니다. 따라서 결과는 참고 자료로 가볍게 활용하고, 중요한 결정은 실제 행동과 경험, 충분한 대화를 근거로 내리는 편이 좋습니다. 이 글은 일반적인 성격 이해를 돕기 위한 정보이며 심리 진단을 대신하지 않습니다.",
          "heading": "결과를 현명하게 활용하는 법과 한계"
        }
      ],
      "title": "16 성격 유형의 4가지 축 해설: E/I·S/N·T/F·J/P 결과 읽는 법"
    },
    "relatedTest": "mbti",
    "slug": "mbti-axes-guide"
  },
  {
    "en": {
      "description": "How IQ scores relate to the average and percentiles, why online results vary, and how to use them sensibly.",
      "sections": [
        {
          "body": "An IQ score compares you with people of a similar age. Many tests set the average at 100 with a standard deviation of about 15. The same number from different tests is not directly comparable because questions and time limits differ.",
          "heading": "A relative position, not a raw score"
        },
        {
          "body": "Assuming a normal distribution, 100 is near the 50th percentile, 115 is roughly the top 16 percent, and 130 is roughly the top 2 percent. These are approximations and depend on proper standardization.",
          "heading": "Reading percentiles"
        },
        {
          "body": "Online tests rarely control fatigue, interruptions, device, practice, or familiarity with the format. Many free tests do not publish age-based norms. Treat the result as a rough self-check, not a verdict on intelligence.",
          "heading": "Why online scores wobble"
        },
        {
          "body": "Pattern finding, reading comprehension, memory, creativity, persistence, and collaboration are different abilities. Looking at which question types were strong or slow is often more useful than focusing on the total.",
          "heading": "Strengths beyond one number"
        },
        {
          "body": "Enjoy online tests for curiosity and strategy review. For school, work, or clinical decisions, use a qualified professional and a standardized assessment. This article is general information, not a diagnosis of ability.",
          "heading": "Using results wisely"
        }
      ],
      "title": "What an IQ Score Means: Percentiles and the Limits of Online Tests"
    },
    "ko": {
      "description": "IQ 점수가 평균과 표준편차를 기준으로 어떻게 해석되는지, 백분위와 어떤 관계인지, 온라인 테스트 결과를 어디까지 믿어야 하는지 설명합니다.",
      "sections": [
        {
          "body": "IQ 점수는 시험에서 맞힌 문제 수를 그대로 보여 주는 점수가 아니라, 같은 연령대의 다른 사람들과 비교했을 때 어느 위치에 있는지를 나타내는 지표입니다. 많은 검사에서는 평균을 100으로 두고, 표준편차를 15 정도로 설정해 점수를 환산합니다. 따라서 IQ 100은 보통이라는 뜻이지 능력이 없다는 뜻이 아니며, 115는 평균보다 한 표준편차 위에 있다는 의미로 해석할 수 있습니다. 중요한 것은 점수 자체보다 그 점수가 어떤 검사에서, 어떤 조건으로, 어떤 비교 집단과 비교해 나왔는지입니다. 검사마다 문항 구성과 난이도, 시간 제한이 다르기 때문에 서로 다른 온라인 테스트의 숫자를 그대로 비교하면 오해가 생깁니다. 숫자는 맥락과 함께 읽어야 의미가 있습니다.",
          "heading": "IQ 점수는 절대 점수가 아니라 상대 위치다"
        },
        {
          "body": "백분위는 점수를 더 직관적으로 이해하게 도와줍니다. 평균 100, 표준편차 15인 정규분포를 가정하면 IQ 100은 대략 상위 50퍼센트 지점, 즉 중간 위치에 해당합니다. IQ 115는 대략 상위 16퍼센트 안쪽, IQ 130은 대략 상위 2퍼센트 안쪽으로 설명되는 경우가 많습니다. 반대로 IQ 85는 하위 16퍼센트 부근으로 볼 수 있습니다. 다만 이 수치는 검사가 정규분포를 따르도록 설계되었다는 전제에서 나온 근사치입니다. 온라인 테스트가 충분한 표본으로 표준화되지 않았다면 백분위 표시도 정확하다고 보기 어렵습니다. 또 백분위가 높다고 해서 모든 종류의 사고 능력이 뛰어나다는 뜻은 아닙니다. 언어 이해, 작업 기억, 처리 속도, 공간 추론처럼 영역별 강점은 서로 다를 수 있습니다.",
          "heading": "백분위로 바꾸어 이해하기"
        },
        {
          "body": "온라인 IQ 테스트는 접근하기 쉽고 재미있지만, 전문 검사와 같은 조건을 갖추기 어렵습니다. 먼저 응시 환경이 통제되지 않습니다. 피곤한 밤에 풀었는지, 중간에 방해를 받았는지, 휴대전화로 풀었는지에 따라 결과가 달라질 수 있습니다. 문항이 공개되어 있거나 비슷한 문제를 연습한 경험이 있어도 점수가 오를 수 있습니다. 반대로 시간 제한에 익숙하지 않거나 문제 형식이 낯설면 실제 능력보다 낮게 나올 수 있습니다. 무엇보다 많은 무료 테스트는 충분한 연령별 표본으로 표준화 과정을 거쳤는지 공개하지 않습니다. 그래서 온라인 점수는 대략적인 자기 점검 정도로 보는 편이 안전합니다. 점수가 예상보다 낮게 나왔다고 해서 지능이 부족하다고 단정할 근거는 되지 않습니다.",
          "heading": "온라인 IQ 테스트가 흔들리는 이유"
        },
        {
          "body": "일상과 업무에서 중요한 능력은 하나의 숫자로 모두 설명되지 않습니다. 패턴을 빨리 찾는 능력, 긴 글을 이해하는 능력, 새로운 정보를 기억하는 능력, 사람들과 협력해 문제를 푸는 능력은 서로 다른 영역입니다. IQ 검사는 일부 인지 능력을 측정하는 도구이지만 창의성, 끈기, 전문 지식, 의사소통 능력을 모두 담지는 못합니다. 그래서 결과를 볼 때는 총점보다 어떤 유형의 문제에서 강했고 어디에서 시간이 오래 걸렸는지를 살펴보는 편이 실용적입니다. 예를 들어 도형 추론은 빠르지만 시간 압박에서 실수가 많다면, 능력을 키우는 방향은 시간 배분 연습일 수 있습니다. 숫자에 일희일비하기보다 학습 습관과 문제 해결 전략을 점검하는 자료로 활용하면 테스트의 가치가 커집니다.",
          "heading": "점수보다 중요한 것: 영역별 강점과 실제 수행"
        },
        {
          "body": "온라인 IQ 테스트는 호기심을 충족하고 자신의 사고 방식을 돌아보는 가벼운 도구로 활용하는 것이 좋습니다. 결과를 공유할 때는 점수만 내세우기보다 어떤 조건에서 풀었는지도 함께 생각해 보세요. 같은 테스트를 반복하면 익숙함 때문에 점수가 오를 수 있으므로, 반복 응시 결과를 능력 향상의 증거로 보기는 어렵습니다. 진학, 취업, 임상적 판단처럼 중요한 결정이 필요하다면 온라인 점수가 아니라 자격을 갖춘 전문가가 표준화된 검사로 평가해야 합니다. 특히 아동의 발달이나 학습 어려움이 걱정된다면 인터넷 테스트로 결론을 내리지 말고 전문 기관에 상담하는 편이 안전합니다. 이 글은 점수 해석을 돕는 일반 정보이며, 개인의 능력을 진단하는 자료가 아닙니다.",
          "heading": "결과를 활용하는 법과 주의할 점"
        }
      ],
      "title": "IQ 점수와 백분위 해석: 온라인 IQ 테스트의 한계와 활용법"
    },
    "relatedTest": "iq",
    "slug": "iq-score-meaning"
  },
  {
    "en": {
      "description": "The Enneagram looks past visible behavior to the motivation and fear underneath it. Here is how the nine types differ, and how this lens compares with MBTI.",
      "sections": [
        {
          "body": "Two people can do the same thing for very different reasons: one double-checks a report to be correct, another to be praised, another to avoid blame. The Enneagram sorts people by that deeper layer, the recurring motivation and fear that shape their choices. When reading your result, it helps to ask not only how you usually act, but when you become unusually sensitive and what you feel you must protect.",
          "heading": "The Enneagram asks why"
        },
        {
          "body": "Type 1 wants to act rightly and fears being flawed or corrupt. Type 2 wants to be needed and loved, and may struggle to name its own needs. Type 3 wants to succeed and be seen as capable, so rest can feel like falling behind. All three can be sensitive to evaluation, but what each is protecting is different.",
          "heading": "Types 1 to 3: correctness, love, achievement"
        },
        {
          "body": "Type 4 values a distinct identity and fears being ordinary or misunderstood. Type 5 finds stability in understanding and guards its energy and time alone. Type 6 looks for safety and trustworthy guidance, preparing for worst cases in advance. Each type handles inner unease in a different way.",
          "heading": "Types 4 to 6: identity, knowledge, security"
        },
        {
          "body": "Type 7 moves toward enjoyable experiences and options, avoiding pain and limitation. Type 8 feels at ease when in control and resists being dominated. Type 9 protects harmony and calm, sometimes at the cost of its own wishes. Outwardly they may all look relaxed, but the feelings they avoid differ.",
          "heading": "Types 7 to 9: joy, control, peace"
        },
        {
          "body": "MBTI describes preferences for taking in information and making decisions, while the Enneagram tells nine stories about motivation. The same MBTI type can pair with different Enneagram types. Treat the result as a mirror for reflection, not a clinical diagnosis or a fixed label, since self-report answers shift with mood and interpretation.",
          "heading": "How it differs from MBTI"
        }
      ],
      "title": "The Enneagram's Nine Types: Core Motivations and Fears"
    },
    "ko": {
      "description": "에니어그램은 겉으로 보이는 행동보다 그 행동을 움직이는 동기와 두려움에 주목하는 성격 이해의 틀입니다. 9가지 유형의 핵심 욕구와 MBTI와의 차이를 정리했습니다.",
      "sections": [
        {
          "body": "같은 행동을 해도 이유는 사람마다 다릅니다. 회의에서 꼼꼼하게 자료를 확인하는 사람이 있는가 하면, 누군가는 인정받고 싶어서, 또 누군가는 실수로 비난받는 상황이 두려워서 같은 행동을 합니다. 에니어그램은 바로 이 지점에 주목합니다. 아홉 가지 유형을 나누는 기준은 취미나 말투 같은 겉모습이 아니라, 마음속 깊은 곳에서 반복되는 핵심 동기와 핵심 두려움입니다. 그래서 에니어그램을 읽을 때는 '나는 평소에 어떻게 행동하는가'보다 '나는 어떤 순간에 유난히 예민해지고, 무엇을 지키려고 애쓰는가'를 떠올리는 편이 더 도움이 됩니다. 스트레스를 받을 때와 편안할 때 모습이 달라지는 이유도, 그 밑에 깔린 동기가 상황에 따라 다른 방식으로 드러나기 때문이라고 설명합니다.",
          "heading": "에니어그램이 묻는 것은 '왜'이다"
        },
        {
          "body": "1유형은 바르게 행동하고 싶은 마음이 강합니다. 실수나 부당함을 그냥 지나치기 어렵고, 스스로에게도 높은 기준을 적용합니다. 그 밑에는 잘못된 사람으로 보일지 모른다는 두려움이 자리하는 경우가 많습니다. 2유형은 가까운 사람에게 필요한 존재가 되고 싶어 합니다. 먼저 챙기고 돕는 데 익숙하지만, 정작 자신의 필요를 말하는 일은 어색해할 수 있습니다. 사랑받지 못하거나 쓸모없는 존재가 될지 모른다는 걱정이 동기를 움직입니다. 3유형은 목표를 이루고 유능한 사람으로 인정받는 데 에너지를 씁니다. 성과가 곧 자신의 가치처럼 느껴지기 쉬워서, 쉬는 시간에도 뒤처지는 듯한 불안이 찾아올 수 있습니다. 세 유형 모두 타인의 시선과 평가에 민감해지기 쉽지만, 지키고 싶은 것이 각각 옳음, 사랑, 성취로 다르다는 점이 핵심입니다.",
          "heading": "1~3유형: 완벽, 사랑, 성취를 향한 마음"
        },
        {
          "body": "4유형은 남과 다른 나만의 정체성을 소중히 여깁니다. 감정의 결을 섬세하게 느끼고, 평범하게 묻히는 상황을 답답해할 수 있습니다. 그 밑에는 특별하지 않거나 이해받지 못할지 모른다는 두려움이 있습니다. 5유형은 세상을 이해하고 지식을 쌓는 데서 안정감을 얻습니다. 혼자 생각할 시간이 꼭 필요하고, 에너지가 소진되는 상황을 미리 피하려는 경향이 있습니다. 준비가 부족한 채 요구받는 상황이 부담스럽게 느껴지기 때문입니다. 6유형은 안전과 신뢰를 중요하게 생각합니다. 최악의 경우를 미리 떠올리며 대비하는 능력이 뛰어나지만, 그만큼 걱정이 길어질 수도 있습니다. 믿을 만한 사람과 기준을 찾으려는 마음이 강하며, 혼자 결정해야 하는 순간에 특히 흔들리기 쉽습니다. 세 유형은 모두 내면의 불안을 다루는 방식이 다르다는 점에서 구분됩니다.",
          "heading": "4~6유형: 정체성, 지식, 안전을 향한 마음"
        },
        {
          "body": "7유형은 즐거운 경험과 새로운 가능성을 향해 빠르게 움직입니다. 지루함이나 답답한 감정에 오래 머무는 것을 힘들어하고, 선택지를 넓혀 두려는 경향이 있습니다. 그 밑에는 고통이나 결핍에 갇힐지 모른다는 두려움이 숨어 있을 수 있습니다. 8유형은 스스로 결정하고 상황을 통제할 수 있을 때 편안합니다. 약한 모습을 보이기 싫어하고, 부당한 대우를 받으면 강하게 맞서는 편입니다. 남에게 휘둘리거나 이용당할지 모른다는 경계심이 동기를 이룹니다. 9유형은 평온한 분위기와 조화를 지키고 싶어 합니다. 갈등을 피하고 다른 사람의 의견에 맞춰 주는 일이 잦지만, 그 과정에서 자신의 바람이 뒤로 밀릴 수 있습니다. 관계가 깨지거나 소란에 휩쓸리는 상황을 두려워하기 때문입니다. 겉으로는 모두 밝거나 차분해 보여도, 피하고 싶은 감정은 서로 다릅니다.",
          "heading": "7~9유형: 즐거움, 통제, 평화를 향한 마음"
        },
        {
          "body": "MBTI가 정보를 받아들이고 판단하는 선호 방식을 네 가지 축으로 설명한다면, 에니어그램은 행동을 움직이는 동기와 두려움을 아홉 가지 이야기로 풀어냅니다. 그래서 MBTI 유형이 같아도 에니어그램 유형은 다를 수 있고, 그 반대도 가능합니다. 어느 쪽이 더 맞다고 다툴 필요는 없습니다. 두 틀은 서로 다른 질문에 답하기 때문입니다. 다만 에니어그램은 오랜 전통 속에서 다듬어진 해석의 틀이지, 임상 진단이나 과학적으로 확정된 분류로 받아들이기는 어렵습니다. 온라인 테스트 결과 역시 자기보고에 기대는 만큼 그날의 기분과 문항 해석에 따라 달라질 수 있습니다. 결과를 낙인처럼 붙이기보다, '나는 어떤 순간에 무엇을 지키려 하는가'를 돌아보는 거울로 쓸 때 가장 쓸모가 있습니다. 유형 설명에서 유난히 마음에 걸리는 문장이 있다면, 그 문장이 가리키는 상황을 일기처럼 적어 보는 것도 좋은 시작입니다.",
          "heading": "MBTI와 무엇이 다르고, 어떻게 활용하면 좋을까"
        }
      ],
      "title": "에니어그램 9가지 유형, 행동 뒤에 숨은 핵심 동기와 두려움"
    },
    "relatedTest": "enneagram",
    "slug": "enneagram-motivation"
  },
  {
    "en": {
      "description": "A fun personality test can still teach you something if you read it well. Learn about self-report limits and the Barnum effect so you do not over-trust a result.",
      "sections": [
        {
          "body": "Part of that uncanny feeling is the Barnum effect: vague, mostly positive statements that fit almost anyone feel personally precise when they arrive under your name. Lines like calm on the outside but thoughtful inside apply to most people. Feeling that a result fits is not, by itself, proof that it is accurate.",
          "heading": "Why results feel so accurate"
        },
        {
          "body": "Most online tests ask how you see yourself, and that view is biased by who you want to be, recent events, and today's mood. Short questions force situation-dependent behavior into one answer, and people near the middle of a trait can flip types between attempts. Look for patterns across results rather than one verdict.",
          "heading": "Limits of self-report tests"
        },
        {
          "body": "Personality traits sit on continuums, and people act differently at work, at home, and among strangers. A type description is a simplified map, useful for orientation but not the territory itself. It becomes a wall when used to excuse behavior or to sum up another person in one word.",
          "heading": "A type is a tendency, not a box"
        },
        {
          "body": "Read the result as questions, not answers. Mark lines that resonate and lines that do not, then recall concrete scenes for each. Ask whether a listed weakness has actually caused problems in your life. Comparing how you see yourself with how close people see you often teaches more than the label.",
          "heading": "Turning a result into self-understanding"
        },
        {
          "body": "Online tests are entertainment and reflection tools, not clinical assessments or medical diagnoses. If low mood or anxiety persists or disrupts daily life, talk to a professional instead of judging yourself by a quiz. Enjoy the result as conversation material, and let your real experience have the final say.",
          "heading": "Where to stop believing"
        }
      ],
      "title": "How to Read Personality Test Results Wisely"
    },
    "ko": {
      "description": "재미로 보는 심리테스트도 읽는 방식에 따라 자기 이해의 도구가 될 수 있습니다. 자기보고식 검사의 한계와 바넘 효과를 알고 결과를 과신하지 않는 방법을 정리했습니다.",
      "sections": [
        {
          "body": "심리테스트 결과를 읽고 '완전히 내 이야기 같다'고 느낀 적이 있을 것입니다. 그 느낌의 일부는 바넘 효과로 설명할 수 있습니다. 바넘 효과란 누구에게나 어느 정도 들어맞는 모호하고 긍정적인 설명을, 마치 나만을 정확히 짚어낸 것처럼 받아들이는 경향을 말합니다. 예를 들어 '겉으로는 차분해 보이지만 속으로는 생각이 많다'거나 '가까운 사람에게는 따뜻하지만 낯선 자리에서는 조심스럽다' 같은 문장은 대다수 사람에게 해당합니다. 그런데도 내 이름이 붙은 결과로 읽으면 특별하게 느껴집니다. 이 효과를 안다고 해서 테스트가 무의미해지는 것은 아닙니다. 다만 '잘 맞는다'는 느낌 자체가 정확성의 증거는 아니라는 점을 기억하면, 결과를 훨씬 차분하게 읽을 수 있습니다.",
          "heading": "결과가 유난히 잘 맞는 것처럼 느껴지는 이유"
        },
        {
          "body": "대부분의 온라인 성격 테스트는 자기보고식입니다. 즉, 내가 나를 어떻게 생각하는지를 묻고 그 답을 모아 유형을 정합니다. 여기에는 몇 가지 한계가 따릅니다. 첫째, 우리는 자신을 객관적으로 보기 어렵습니다. 되고 싶은 모습이나 최근에 겪은 일이 답에 스며들기 쉽습니다. 둘째, 그날의 기분과 몸 상태가 답을 흔듭니다. 피곤한 날에는 평소보다 내향적인 선택지를 고르기 쉽습니다. 셋째, 문항은 짧고 선택지는 제한적이라, 상황에 따라 달라지는 실제 모습을 한 가지 답으로 눌러 담아야 합니다. 넷째, 중간쯤에 있는 성향을 억지로 한쪽 유형으로 나누면, 경계선에 있는 사람은 할 때마다 다른 결과를 받기도 합니다. 그래서 한 번의 결과로 자신을 확정하기보다, 여러 번의 결과에서 반복되는 경향을 보는 편이 낫습니다.",
          "heading": "자기보고식 검사가 가진 구조적인 한계"
        },
        {
          "body": "성격은 네 글자나 한 가지 숫자로 딱 잘라 나눌 수 있는 것이 아닙니다. 대부분의 성향은 연속선 위에 있고, 사람은 상황과 상대에 따라 다르게 행동합니다. 직장에서 꼼꼼한 사람이 집에서는 느긋할 수 있고, 친구들 사이에서 활발한 사람이 낯선 모임에서는 조용할 수 있습니다. 유형 설명은 이 복잡한 모습을 이해하기 쉽게 단순화한 지도에 가깝습니다. 지도가 실제 지형과 다르다고 해서 쓸모없는 것은 아니지만, 지도를 지형 자체로 착각하면 곤란합니다. '나는 원래 이런 유형이라 어쩔 수 없어'라는 말로 성장을 멈추거나, '너는 그 유형이라 그래'라며 상대를 단정하는 순간, 테스트는 이해의 도구가 아니라 벽이 됩니다. 유형은 경향을 가리키는 참고 자료일 뿐, 사람의 전부를 설명하지 못합니다.",
          "heading": "유형은 상자가 아니라 경향에 가깝다"
        },
        {
          "body": "테스트를 잘 활용하려면 결과를 정답이 아니라 질문으로 바꾸어 읽는 것이 좋습니다. 설명 중에서 유난히 공감되는 문장과, 반대로 전혀 맞지 않는 문장을 각각 표시해 보세요. 공감되는 문장에서는 최근에 그 모습이 드러난 구체적인 장면을 떠올려 보고, 맞지 않는 문장에서는 어떤 상황에서 다르게 행동하는지 생각해 보는 것입니다. 이렇게 하면 막연한 유형 설명이 내 실제 경험과 연결됩니다. 또 결과에 적힌 강점과 약점을 그대로 받아들이기보다, '이 약점이 실제로 내 생활을 불편하게 만든 적이 있는가'를 따져 보면 과장된 해석을 걸러낼 수 있습니다. 가까운 사람과 결과를 나누며 서로가 보는 모습과 비교하는 것도 도움이 됩니다. 내가 보는 나와 남이 보는 나의 차이가 오히려 더 흥미로운 자기 이해의 재료가 됩니다.",
          "heading": "결과를 자기 이해로 바꾸는 읽는 법"
        },
        {
          "body": "온라인 심리테스트는 재미와 자기 성찰을 위한 콘텐츠이며, 임상 심리검사나 의학적 진단을 대신할 수 없습니다. 우울감이나 불안이 오래 이어지거나 일상생활에 지장이 생긴다면, 테스트 결과로 스스로를 판단하기보다 전문가와 상담하는 편이 안전합니다. 채용이나 진로처럼 중요한 결정을 유형 결과만으로 내리는 것도 바람직하지 않습니다. 연구에서 널리 쓰이는 성격 검사는 문항 개발과 검증 과정을 거치며, 그 결과조차 전문가의 해석을 전제로 합니다. 가볍게 즐기는 테스트는 그 가벼움 안에서 가치가 있습니다. 결과를 친구와 나누며 서로를 조금 더 이해하는 대화 소재로 쓰고, 마음에 걸리는 문장은 스스로를 돌아보는 계기로 삼되, 최종 판단은 언제나 내 실제 경험과 행동에 두는 것. 그 균형이 심리테스트를 현명하게 읽는 방법입니다.",
          "heading": "어디까지 믿고, 어디서 멈춰야 할까"
        }
      ],
      "title": "심리테스트 결과를 현명하게 읽는 법: 자기보고식 검사의 한계와 바넘 효과"
    },
    "relatedTest": "mbti",
    "slug": "personality-test-limits"
  },
  {
    "en": {
      "description": "Why endless short videos are so easy to keep watching, and practical ways to cut back without relying on willpower alone. This is habit guidance, not a medical diagnosis.",
      "sections": [
        {
          "body": "People often say dopamine addiction about short-form video, but an online quiz cannot diagnose anything, and neither can this article. Dopamine is involved in reward and motivation, closer to wanting to do something again than to pleasure itself. Fast, stimulating clips can make slower rewards like reading feel dull by comparison.",
          "heading": "First, this is not a diagnosis"
        },
        {
          "body": "Notice when you watch longest, such as in bed or while commuting. Notice the trigger: boredom, avoidance, or a notification. And notice how you feel afterward, refreshed or vaguely regretful. Checking your phone's screen-time report turns guilt into concrete information you can act on.",
          "heading": "Three questions to check your habit"
        },
        {
          "body": "Add friction to the habit: turn off notifications, remove icons from the home screen, disable autoplay, set app time limits, and charge your phone outside the bedroom. Reduce friction for what you want instead, like leaving a book by your pillow. People usually take the easiest option, so make the easy option the one you want.",
          "heading": "Change the environment, not just willpower"
        },
        {
          "body": "Cutting back leaves empty minutes that the phone will refill unless you plan alternatives: a short walk, stretching, music, a few pages of a book. They should be genuinely pleasant, not just duties. A set window, like twenty minutes after dinner, beats a vow to never watch again.",
          "heading": "Prepare something to fill the gap"
        },
        {
          "body": "Some days you will watch longer than planned; that is normal, not failure. Track the weekly average rather than judging single days, and prioritize sleep on stressful days. If use keeps disrupting work, study, sleep, or relationships despite your efforts, consider professional support.",
          "heading": "Handling bad days"
        }
      ],
      "title": "Checking Your Short-Form Video Habits, Realistically"
    },
    "ko": {
      "description": "짧은 영상을 끊임없이 넘기는 습관이 왜 생기는지, 그리고 의지력에만 기대지 않고 사용 시간을 줄이는 현실적인 방법을 정리했습니다. 의학적 진단이 아닌 생활 습관 점검 글입니다.",
      "sections": [
        {
          "body": "요즘 숏폼 영상을 오래 보면 '도파민 중독'이라는 말을 쉽게 접하게 됩니다. 하지만 이 글은 의학적 진단이나 치료를 다루지 않으며, 온라인 테스트 결과로 중독 여부를 판단할 수도 없습니다. 도파민은 뇌에서 보상과 동기 부여에 관여하는 신경전달물질로, 즐거움 그 자체라기보다 '다시 하고 싶다'는 기대와 탐색을 부추기는 쪽에 가깝다고 알려져 있습니다. 짧고 자극적인 콘텐츠가 반복되면 뇌가 그 빠른 보상에 익숙해져, 책 읽기나 공부처럼 보상이 느린 활동이 더 지루하게 느껴질 수 있습니다. 중요한 것은 자신을 탓하는 일이 아니라, 어떤 상황에서 손이 먼저 휴대폰으로 가는지를 알아차리는 것입니다. 습관은 환경과 계기가 만들며, 환경과 계기를 바꾸면 습관도 조금씩 달라집니다.",
          "heading": "먼저 분명히 해 둘 것: 이것은 진단이 아니다"
        },
        {
          "body": "줄이기 전에 먼저 현재 모습을 구체적으로 보는 것이 좋습니다. 첫째, 하루 중 언제 가장 오래 보는지 떠올려 보세요. 잠들기 전 침대, 출퇴근길, 식사 시간처럼 특정 장면이 반복되는 경우가 많습니다. 둘째, 보기 시작하는 계기가 무엇인지 살펴보세요. 심심해서인지, 하기 싫은 일을 미루고 싶어서인지, 알림이 울려서인지에 따라 대책이 달라집니다. 셋째, 보고 난 뒤의 기분을 확인해 보세요. 가볍게 즐겁고 개운한지, 아니면 시간만 흘렀다는 찝찝함이 남는지 구분하는 것입니다. 휴대폰의 스크린 타임 기능을 켜서 실제 사용 시간을 숫자로 확인하면 막연한 죄책감이 구체적인 정보로 바뀝니다. 숫자를 보고 놀랐다면, 그만큼 바꿀 여지도 크다는 뜻입니다.",
          "heading": "내 습관을 점검하는 세 가지 질문"
        },
        {
          "body": "습관을 줄이는 데 의지력만으로 버티는 방식은 오래가기 어렵습니다. 대신 마찰을 늘리는 방법이 효과적입니다. 자주 여는 앱의 알림을 끄고, 홈 화면에서 아이콘을 치워 한 단계 더 거쳐야 열리게 만들어 보세요. 자동 재생을 끄거나, 앱별 사용 시간 제한을 설정하는 것도 도움이 됩니다. 침대 옆에 충전기를 두지 않고 거실에 두면 잠들기 전 사용이 자연스럽게 줄어듭니다. 반대로 하고 싶은 활동의 마찰은 줄이는 것이 좋습니다. 읽고 싶은 책을 베개 옆에 두고, 운동복을 눈에 보이는 곳에 꺼내 두는 식입니다. 사람은 대개 가장 쉬운 선택을 하므로, 쉬운 선택이 내가 원하는 쪽이 되도록 환경을 설계하는 것이 핵심입니다. 한 번에 다 바꾸려 하기보다 한 가지 장면부터 바꾸는 편이 지속하기 쉽습니다.",
          "heading": "의지력보다 환경을 바꾸는 방법"
        },
        {
          "body": "숏폼을 줄이면 그 시간에 빈틈이 생기고, 빈틈은 대개 다시 휴대폰으로 채워집니다. 그래서 줄이는 계획과 함께 대체 활동을 미리 정해 두는 것이 중요합니다. 짧은 산책, 스트레칭, 음악 듣기, 종이책 몇 쪽 읽기처럼 시작하기 쉬운 것들이 좋습니다. 핵심은 대체 활동도 어느 정도는 즐거워야 한다는 점입니다. 재미없는 의무로만 채우면 오래가지 못합니다. 또 '아예 보지 않겠다'는 극단적인 다짐보다, '저녁 식사 후 20분만 본다'처럼 시간과 장소를 정해 두는 방식이 현실적입니다. 정해 둔 시간에 마음 편히 즐기면, 나머지 시간에 참아야 한다는 압박이 줄어듭니다. 친구와 함께 사용 시간을 공유하며 가볍게 경쟁하는 것도 동기 부여가 될 수 있습니다.",
          "heading": "빈 시간을 채울 대체 활동을 준비하기"
        },
        {
          "body": "습관을 바꾸는 과정에서는 계획보다 오래 본 날이 반드시 생깁니다. 그날을 실패로 규정하고 전부 포기하는 것이 가장 흔한 함정입니다. 하루의 숫자에 일희일비하기보다, 일주일 단위로 평균이 조금씩 줄어드는지를 보는 편이 건강합니다. 피곤하거나 스트레스가 큰 날에는 보상을 찾는 마음이 강해지는 것이 자연스러우니, 그런 날에는 잠과 휴식을 먼저 챙기는 것도 방법입니다. 다만 사용 시간을 스스로 조절하기 어렵고, 학업이나 업무, 수면과 인간관계에 지속적인 지장이 생긴다면 혼자 버티기보다 전문가의 도움을 받는 것이 좋습니다. 이 글의 내용은 일반적인 생활 습관 정보일 뿐 개인의 상태를 판단하지 않습니다. 목표는 완벽한 절제가 아니라, 내가 시간을 어디에 쓸지 스스로 정하는 감각을 되찾는 것입니다.",
          "heading": "실패한 날을 대하는 태도와 주의할 점"
        }
      ],
      "title": "숏폼과 도파민 습관 점검하기: 무리하지 않고 줄이는 현실적인 방법"
    },
    "relatedTest": "dopamine",
    "slug": "dopamine-habits"
  },
  {
    "en": {
      "description": "One person hears a problem and reaches for a solution; another reaches for empathy first. Understanding the T and F difference helps you offer both.",
      "sections": [
        {
          "body": "When a friend says they got scolded at work, some people immediately ask what happened and how to fix it, while others first say that must have felt awful. Thinking types tend to help by analyzing, feeling types by acknowledging emotions and protecting the relationship. Neither is warmer or smarter; the order differs.",
          "heading": "The same worry, a different first response"
        },
        {
          "body": "A thinking-oriented person quickly organizes causes and fixes, so advice comes out fast. It is meant as care, but a still-upset listener may hear criticism, and a feeling-oriented partner may read skipped emotions as indifference. The care is real; it just shows up as problem-solving action.",
          "heading": "When T sounds cold"
        },
        {
          "body": "A feeling-oriented person empathizes first and chooses words carefully to keep harmony, which can feel indirect to someone waiting for a conclusion. But that empathy is often groundwork: once feelings settle, rational discussion becomes possible. Both styles have their own logic.",
          "heading": "When F sounds frustrating"
        },
        {
          "body": "Name the feeling in one sentence, then offer the solution: that sounds rough; here is how the report could go better next time. Or ask directly whether they want listening or brainstorming right now. That one question prevents most misunderstandings and signals respect.",
          "heading": "A simple order that includes both"
        },
        {
          "body": "T and F describe tendencies, not fixed behavior in every situation. A logical person may want empathy from a partner, and an emotional person may want a firm conclusion at work. Ask how your style lands, and treat the difference as information, not a verdict.",
          "heading": "Observation beats labels"
        }
      ],
      "title": "T vs F Communication: Offering Empathy and Solutions Together"
    },
    "ko": {
      "description": "같은 이야기를 듣고도 한 사람은 해결책을, 다른 사람은 공감을 먼저 떠올립니다. T와 F의 대화 차이를 이해하고 두 가지를 함께 전하는 방법을 정리했습니다.",
      "sections": [
        {
          "body": "친구가 '오늘 상사한테 혼났어'라고 말했을 때, 어떤 사람은 곧바로 '무슨 일인데? 어떻게 하면 되겠네'라며 해결책부터 찾고, 어떤 사람은 '속상했겠다'라며 마음부터 살핍니다. 성격 유형에서 T(사고형)와 F(감정형)의 차이는 주로 이 지점에서 드러납니다. T 성향이 강한 사람은 문제를 분석하고 논리적으로 정리하는 데서 도움을 준다고 느끼고, F 성향이 강한 사람은 상대의 감정을 알아주고 관계를 지키는 데서 도움을 준다고 느낍니다. 어느 쪽이 더 따뜻하거나 더 이성적이라는 뜻은 아닙니다. 다만 대화를 시작하는 순서와, 상대가 '이해받았다'고 느끼는 지점이 다를 뿐입니다. 이 차이를 모르면 선의로 건넨 말이 엉뚱하게 닿는 일이 반복됩니다.",
          "heading": "같은 고민, 전혀 다른 첫 반응"
        },
        {
          "body": "T 성향의 사람은 상대의 이야기를 들으면 머릿속에서 원인과 해결 방법을 빠르게 정리합니다. 그래서 '그건 네가 먼저 확인했어야지'나 '다음부터는 이렇게 하면 돼' 같은 말이 자연스럽게 나옵니다. 본인에게는 문제를 해결해 주려는 애정의 표현이지만, 듣는 사람은 아직 속상한 마음이 정리되지 않은 상태에서 지적을 받은 것처럼 느낄 수 있습니다. 특히 F 성향의 상대에게는 감정을 건너뛰고 결론으로 가는 대화가 '내 마음은 중요하지 않구나'라는 신호로 읽히기 쉽습니다. 그렇다고 T 성향의 사람이 감정이 없는 것은 아닙니다. 감정을 표현하는 방식이 해결 행동으로 나타날 뿐입니다. 이 점을 서로 알면, 해결책을 제시하는 말을 무관심으로 오해하는 일이 줄어듭니다.",
          "heading": "T의 말이 차갑게 들리는 순간"
        },
        {
          "body": "반대로 F 성향의 사람은 상대의 감정에 먼저 공감하고, 분위기와 관계를 해치지 않으려 조심스럽게 말을 고릅니다. 그래서 결론을 바로 말하지 않고 돌려 말하거나, 상대의 기분을 살피느라 자신의 의견을 늦게 꺼내기도 합니다. T 성향의 상대에게는 이 과정이 '그래서 결론이 뭐야'라는 답답함으로 느껴질 수 있습니다. 또 공감 위주의 반응만 이어지면, 정작 문제를 해결하고 싶은 사람에게는 이야기가 제자리걸음을 하는 것처럼 보입니다. 하지만 F 성향의 공감은 회피가 아니라, 상대가 마음을 열 수 있는 토대를 만드는 과정인 경우가 많습니다. 감정이 정리되어야 이성적인 논의도 가능해진다는 감각이 밑에 깔려 있습니다. 두 방식 모두 나름의 논리를 가지고 있다는 점을 인정하는 것이 대화의 출발점입니다.",
          "heading": "F의 말이 답답하게 들리는 순간"
        },
        {
          "body": "두 가지를 함께 전하는 가장 쉬운 방법은 순서를 정하는 것입니다. 먼저 상대의 감정을 한 문장으로 짚어 주고, 그다음에 해결책을 제안하는 것입니다. 예를 들어 '혼나서 속상했겠다. 그런데 그 보고서는 이렇게 고치면 다음엔 괜찮을 것 같아'처럼 말하면, 공감과 해결이 한 대화 안에 들어갑니다. 반대로 공감이 익숙한 사람은 공감 뒤에 '어떻게 하고 싶어? 같이 방법 찾아볼까'라고 물어 대화를 앞으로 나아가게 할 수 있습니다. 상대에게 직접 묻는 방법도 좋습니다. '지금은 그냥 들어줄까, 아니면 같이 해결책을 찾아볼까'라는 한 문장이 많은 오해를 예방합니다. 묻는 것 자체가 상대를 존중한다는 신호이기도 합니다. 처음에는 어색해도 몇 번 반복하면 자연스러운 습관이 됩니다.",
          "heading": "공감과 해결책을 함께 전하는 순서"
        },
        {
          "body": "T와 F는 선호의 경향일 뿐, 모든 상황에서 고정된 행동을 예측해 주지는 않습니다. 평소 논리적인 사람도 가까운 관계에서는 공감을 먼저 원할 수 있고, 평소 감성적인 사람도 업무에서는 단호한 결론을 선호할 수 있습니다. 그래서 유형 이름으로 상대를 단정하기보다, 이 사람이 지금 어떤 반응을 원하는지 살피는 태도가 더 중요합니다. 내 대화 방식이 상대에게 어떻게 닿는지 피드백을 주고받는 것도 도움이 됩니다. '내가 해결책부터 말하면 어떤 기분이 들어'라고 가볍게 물어보면, 서로의 차이를 다툼이 아니라 정보로 나눌 수 있습니다. 결국 좋은 대화는 유형이 같아서가 아니라, 서로의 방식을 이해하고 조금씩 맞춰 가려는 노력에서 만들어집니다. 공감과 해결책은 경쟁하는 선택지가 아니라, 순서만 잘 잡으면 함께 갈 수 있는 두 가지 선물입니다.",
          "heading": "유형보다 중요한 것은 상대에 대한 관찰"
        }
      ],
      "title": "T(사고형)와 F(감정형)의 대화 방식 차이: 공감과 해결책을 함께 전하는 법"
    },
    "relatedTest": "tf",
    "slug": "tf-communication"
  },
  {
    "en": {
      "description": "Compatibility charts are a fun starting point, not the whole story. What actually sustains a relationship is conversation, trust, and everyday patterns.",
      "sections": [
        {
          "body": "Looking up a partner's type and checking a chart is common, and it makes differences easy to talk about. But types simplify a person, and charts match those simplifications. Couples with the same type pairing can thrive or split; what differs is how they actually talk, keep promises, and share daily life.",
          "heading": "The fun and limits of compatibility charts"
        },
        {
          "body": "One partner recharges at home, the other by going out. One wants to talk through conflict immediately, the other needs time alone first. Neither is wrong; the rhythms differ. What matters is whether you can negotiate, like one shared day and one rest day each weekend.",
          "heading": "Difference is material for adjustment"
        },
        {
          "body": "Lasting couples tend to express hurt before it piles up, using feelings and needs instead of attacks. I felt hurt; please tell me in advance opens conversation in a way you always do this does not. Listening fully and briefly reflecting back what you heard prevents most misunderstandings.",
          "heading": "First pillar: how you talk"
        },
        {
          "body": "After early excitement, trust and lifestyle carry the relationship. Trust grows from small kept promises, honesty about money, and consistent behavior. Sleep schedules, spending, chores, rest, and family boundaries matter daily, so checking how your lives mesh is the realistic compatibility test.",
          "heading": "Trust and everyday patterns"
        },
        {
          "body": "Attachment styles describe tendencies when closeness or anxiety rises, and they can build understanding. They are not fixed labels; responses change with experience and a partner's steadiness. This article is general information, not counseling, and repeated painful conflict is worth professional support.",
          "heading": "Using attachment types carefully"
        }
      ],
      "title": "Reading Relationship Compatibility Beyond Type Charts"
    },
    "ko": {
      "description": "유형 궁합표는 재미있는 출발점이지만 관계의 전부는 아닙니다. 궁합을 건강하게 읽는 법과, 실제로 관계를 지탱하는 대화·신뢰·생활 패턴을 정리했습니다.",
      "sections": [
        {
          "body": "연애를 시작하면 상대의 성격 유형을 찾아보고 궁합표를 대조해 보는 일이 흔합니다. 잘 맞는다는 결과를 보면 안심이 되고, 안 맞는다는 결과를 보면 괜히 불안해지기도 합니다. 궁합표는 두 사람의 차이를 이야깃거리로 만들어 준다는 점에서 재미있는 출발점입니다. 하지만 유형은 한 사람의 경향을 단순화한 것이고, 궁합표는 그 단순화된 정보끼리 맞춘 표에 불과합니다. 실제로는 같은 유형 조합이라도 어떤 커플은 오래 잘 지내고 어떤 커플은 금방 헤어집니다. 그 차이를 만드는 것은 유형 이름이 아니라, 두 사람이 실제로 어떻게 대화하고, 약속을 지키고, 일상을 나누는가입니다. 궁합 결과는 참고 자료로 가볍게 읽고, 판단은 실제 관계의 모습에 두는 편이 건강합니다.",
          "heading": "궁합표가 주는 재미와 그 한계"
        },
        {
          "body": "성격이 다르다는 것 자체는 관계의 문제가 아닙니다. 한 사람은 주말에 집에서 쉬어야 충전되고 다른 사람은 밖에서 사람을 만나야 충전될 수 있습니다. 한 사람은 갈등이 생기면 바로 이야기해야 풀리고, 다른 사람은 혼자 정리할 시간이 필요합니다. 이런 차이는 어느 쪽이 옳고 그른 문제가 아니라, 서로의 리듬이 다르다는 정보입니다. 중요한 것은 차이를 발견했을 때 '우리는 안 맞아'로 결론 내리는 대신, '어떻게 맞추면 둘 다 덜 힘든지'를 이야기할 수 있는가입니다. 예를 들어 주말 하루는 함께 나가고 하루는 각자 쉬는 식의 합의는, 유형이 같아서가 아니라 조율하려는 노력이 있어서 가능합니다. 오히려 차이가 분명한 커플이 조율법을 일찍 배우는 경우도 많습니다.",
          "heading": "차이는 문제가 아니라 조율의 재료다"
        },
        {
          "body": "오래가는 커플들의 공통점 중 하나는 서운함을 쌓아 두지 않고 표현하는 방식이 있다는 점입니다. 핵심은 불만을 말할 때 상대를 공격하지 않고 자신의 감정과 필요를 전하는 것입니다. '너는 항상 그래'라는 말은 방어를 부르지만, '그때 나는 서운했어. 다음에는 미리 알려 주면 좋겠어'라는 말은 대화를 엽니다. 또 상대의 말을 끊지 않고 끝까지 듣는 태도, 이해한 내용을 짧게 되짚어 확인하는 습관은 오해를 크게 줄여 줍니다. 대화가 자꾸 싸움으로 번진다면, 감정이 격해진 순간에는 잠시 쉬었다가 정해진 시간에 다시 이야기하는 규칙을 만들어 두는 것도 방법입니다. 유형이 무엇이든, 안전하게 말하고 들을 수 있는 구조가 있으면 대부분의 차이는 다룰 수 있는 문제가 됩니다.",
          "heading": "관계를 지탱하는 첫 번째 기둥, 대화 방식"
        },
        {
          "body": "연애의 설렘이 지나간 뒤 관계를 지탱하는 것은 신뢰와 생활 패턴입니다. 신뢰는 큰 사건보다 작은 약속을 지키는 반복에서 쌓입니다. 말한 시간에 연락하기, 돈 문제에서 솔직하기, 상대가 없을 때도 같은 태도를 유지하기 같은 것들입니다. 생활 패턴도 중요합니다. 잠자는 시간, 돈 쓰는 방식, 집안일과 휴식에 대한 기대, 가족과의 거리 같은 일상적인 요소가 크게 어긋나면, 성격이 잘 맞아도 매일 부딪히게 됩니다. 반대로 이런 패턴이 비슷하거나 조율이 잘되면 성격 차이는 오히려 서로를 보완하는 재미가 됩니다. 그래서 상대를 볼 때는 유형보다, 이 사람의 일상과 가치관이 내 삶과 어떻게 맞물리는지를 살펴보는 것이 더 현실적인 궁합 확인입니다.",
          "heading": "신뢰와 생활 패턴이라는 현실적인 조건"
        },
        {
          "body": "애착 유형은 관계에서 불안할 때와 가까워질 때 보이는 반응 경향을 설명하는 틀입니다. 연락이 늦으면 불안해지는 사람, 가까워질수록 거리를 두고 싶어지는 사람처럼 각자의 패턴을 이해하는 데 도움이 됩니다. 다만 애착 유형 역시 고정된 낙인이 아닙니다. 상대와의 경험, 관계의 안정감에 따라 반응은 달라질 수 있고, 노력으로 더 안정적인 방식에 가까워지는 사람도 많습니다. 온라인 테스트 결과만으로 자신이나 상대를 단정하거나, 관계의 미래를 예언처럼 받아들이는 것은 피하는 편이 좋습니다. 이 글의 내용은 일반적인 관계 이해를 돕기 위한 정보이며, 상담이나 진단을 대신하지 않습니다. 반복되는 갈등으로 힘들다면 전문가의 도움을 받는 것도 좋은 선택입니다. 결국 궁합의 진짜 답은 표가 아니라, 두 사람이 만들어 가는 매일의 태도 안에 있습니다.",
          "heading": "애착 유형으로 읽을 때 주의할 점"
        }
      ],
      "title": "연애 궁합을 유형으로 읽는 법: 궁합보다 중요한 대화, 신뢰, 생활 패턴"
    },
    "relatedTest": "attachment",
    "slug": "relationship-compatibility"
  }
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export function articlesForTest(testSlug: string): Article[] {
  const related = ARTICLES.filter((a) => a.relatedTest === testSlug);
  return related.length > 0 ? related : ARTICLES.slice(0, 2);
}
