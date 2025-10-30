$("document").ready(function () {
  sessionStorage.clear();

  var currentQuestion = 0;
  var totalQuestions = 0;
  var userAnswers = {};
  var all_questions;
  var all_questions_en;
  var all_evidences;
  var all_evidences_en;
  var faq;
  var faq_en;

  //hide the form buttons when its necessary
  function hideFormBtns() {
    $("#nextQuestion").hide();
    $("#backButton").hide();
  }

  //Once the form begins, the questions' data and length are fetched.
  function getQuestions() {
    return fetch("question-utils/all-questions.json")
      .then((response) => response.json())
      .then((data) => {
        all_questions = data;
        totalQuestions = data.length;

        // Fetch the second JSON file
        return fetch("question-utils/all-questions-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            all_questions_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch all-questions-en.json:", error);
            // (Error handling)
          });
      })
      .catch((error) => {
        console.error("Failed to fetch all-questions:", error);
        // (Error handling)
      });
  }

  //Once the form begins, the evidences' data and length are fetched.
  function getEvidences() {
    return fetch("question-utils/cpsv.json")
      .then((response) => response.json())
      .then((data) => {
        all_evidences = data;

        // Fetch the second JSON file
        return fetch("question-utils/cpsv-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            all_evidences_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch cpsv-en:", error);
            // (Error handling)
          });
      })
      .catch((error) => {
        console.error("Failed to fetch cpsv:", error);
        // (Error handling)
      });
  }

  //Once the form begins, the faqs' data is fetched.
  function getFaq() {
    return fetch("question-utils/faq.json")
      .then((response) => response.json())
      .then((data) => {
        faq = data;
        totalFaq = data.length;

        // Fetch the second JSON file
        return fetch("question-utils/faq-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            faq_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch faq-en:", error);
            // (Error handling)
          });
      })
      .catch((error) => {
        console.error("Failed to fetch faq:", error);
        // (Error handling)
      });
  }

  // *** ΕΔΩ ΕΙΝΑΙ Η ΑΛΛΑΓΗ! ***
  // Αυτή η συνάρτηση διαβάζει πλέον τη σωστή δομή PublicService
  function getEvidencesById(id) {
    var selectedEvidencesData;
    currentLanguage === "greek"
      ? (selectedEvidencesData = all_evidences)
      : (selectedEvidencesData = all_evidences_en);

    // 1. Βρίσκουμε το σωστό αντικείμενο από τη λίστα 'evidence'
    var selectedEvidence = selectedEvidencesData.PublicService.evidence.find(
      (evidence) => evidence.id === id
    );

    if (selectedEvidence) {
      // 2. Κάνουμε loop μέσα στη λίστα 'evs' που περιέχει
      const evidenceListElement = document.getElementById("evidences");
      selectedEvidence.evs.forEach((evsItem) => {
        const listItem = document.createElement("li");
        // 3. Εμφανίζουμε τον τίτλο και την περιγραφή
        listItem.innerHTML = `<b>${evsItem.title}:</b> ${evsItem.description}`;
        evidenceListElement.appendChild(listItem);
      });
    } else {
      console.log(`Evidence with ID '${id}' not found.`);
    }
  }

  //text added in the final result
  function setResult(text) {
    const resultWrapper = document.getElementById("resultWrapper");
    const result = document.createElement("h5");
    result.textContent = text;
    resultWrapper.appendChild(result);
  }

  function loadFaqs() {
    var faqData = currentLanguage === "greek" ? faq : faq_en;
    var faqTitle =
      currentLanguage === "greek"
        ? "Συχνές Ερωτήσεις (Υποτροφίες ΙΚΥ)"
        : "Frequently Asked Questions (IKY Scholarships)";

    var faqElement = document.createElement("div");

    faqElement.innerHTML = `
        <div class="govgr-heading-m language-component" data-component="faq" tabIndex="15">
          ${faqTitle}
        </div>
    `;

    var ft = 16;
    faqData.forEach((faqItem) => {
      var faqSection = document.createElement("details");
      faqSection.className = "govgr-accordion__section";
      faqSection.tabIndex = ft;

      faqSection.innerHTML = `
        <summary class="govgr-accordion__section-summary">
          <h2 class="govgr-accordion__section-heading">
            <span class="govgr-accordion__section-button">
              ${faqItem.question}
            </span>
          </h2>
        </summary>
        <div class="govgr-accordion__section-content">
          <p class="govgr-body">
          ${convertURLsToLinks(faqItem.answer)}
          </p>
        </div>
      `;

      faqElement.appendChild(faqSection);
      ft++;
    });

    $(".faqContainer").html(faqElement);
  }

  // get the url from faqs and link it
  function convertURLsToLinks(text) {
    return text.replace(
      /https:\/\/www\.gov\.gr\/[\S]+/g,
      '<a href="$&" target="_blank">' + "myKEPlive" + "</a>" + "."
    );
  }


  //Εachtime back/next buttons are pressed the form loads a question
  function loadQuestion(questionId, noError) {

    $("#nextQuestion").show();
    if (currentQuestion > 0) {
      $("#backButton").show();
    } else {
      $("#backButton").hide();
    }

    currentLanguage === "greek"
      ? (question = all_questions[questionId])
      : (question = all_questions_en[questionId]);
    var questionElement = document.createElement("div");

    if (noError) {
      questionElement.innerHTML = `
                <div class='govgr-field'>
                    <fieldset class='govgr-fieldset' aria-describedby='radio-country'>
                        <legend role='heading' aria-level='1' class='govgr-fieldset__legend govgr-heading-l'>
                            ${question.question}
                        </legend>
                        <div class='govgr-radios' id='radios-${questionId}'>
                            <ul>
                                ${question.options
          .map(
            (option, index) => `
                                    <div class='govgr-radios__item'>
                                        <label class='govgr-label govgr-radios__label'>
                                            ${option}
                                            <input class='govgr-radios__input' type='radio' name='question-option' value='${option}' />
                                        </label>
                                    </div>
                                `
          )
          .join("")}
                            </ul>
                        </div>
                    </fieldset>
                </div>
            `;
    } else {
      questionElement.innerHTML = `
            <div class='govgr-field govgr-field__error' id='$id-error'>
            <legend role='heading' aria-level='1' class='govgr-fieldset__legend govgr-heading-l'>
                        ${question.question}
                    </legend>
                <fieldset class='govgr-fieldset' aria-describedby='radio-error'>
                    <legend  class='govgr-fieldset__legend govgr-heading-m language-component' data-component='chooseAnswer'>
                        Επιλέξτε την απάντησή σας
                    </legend>
                    <p class='govgr-hint language-component' data-component='oneAnswer'>Μπορείτε να επιλέξετε μόνο μία επιλογή.</p>
                    <div class='govgr-radios id='radios-${questionId}'>
                        <p class='govgr-error-message'>
                            <span class='govgr-visually-hidden language-component' data-component='errorAn'>Λάθος:</span>
                            <span class='language-component' data-component='choose'>Πρέπει να επιλέξετε μια απάντηση</span>
                        </p>
                        
                            ${question.options
          .map(
            (option, index) => `
                                <div class='govgr-radios__item'>
                                    <label class='govgr-label govgr-radios__label'>
                                        ${option}
                                        <input class='govgr-radios__input' type='radio' name='question-option' value='${option}' />
                                    </label>
                                </div>
                            `
          )
          .join("")}
                    </div>
                </fieldset>
            </div>
        `;

      if (currentLanguage === "english") {
        var components = Array.from(
          questionElement.querySelectorAll(".language-component")
        );
        components.slice(-4).forEach(function (component) {
          var componentName = component.dataset.component;
          component.textContent =
            languageContent[currentLanguage][componentName];
        });
      }
    }

    $(".question-container").html(questionElement);

    var answer = sessionStorage.getItem("answer_" + currentQuestion);
    if (answer) {
      var answerIndex = parseInt(answer) - 1;
      $($('input[name="question-option"]')[answerIndex]).prop("checked", true);
    }
  }

  function skipToEnd(message) {
    const errorEnd = document.createElement("h5");
    const error =
      currentLanguage === "greek"
        ? "Λυπούμαστε, με βάση τις απαντήσεις σας, δεν φαίνεται να πληροίτε τα βασικά κριτήρια για τις τρέχουσες υποτροφίες ΙΚΥ."
        : "We are sorry, but based on your answers, you do not seem to meet the basic criteria for the current IKY scholarships.";
    errorEnd.className = "govgr-error-summary";
    errorEnd.textContent = error + " " + message;
    $(".question-container").html(errorEnd);
    hideFormBtns();
  }

  $("#startBtn").click(function () {
    $("#intro").html("");
    $("#languageBtn").hide();
    $("#questions-btns").show();
  });

  function retrieveAnswers() {
    var allAnswers = [];
    for (var i = 0; i < totalQuestions; i++) {
      var answer = sessionStorage.getItem("answer_" + i);
      allAnswers.push(answer);
    }

    if (allAnswers[0] === "1") {
      setResult("Απαιτούνται δικαιολογητικά για Προπτυχιακές Σπουδές:");
      getEvidencesById("E1");
      getEvidencesById("E2");
      getEvidencesById("E3");
    }
    else if (allAnswers[0] === "2") {
      setResult("Απαιτούνται δικαιολογητικά για Μεταπτυχιακές Σπουδές:");
      getEvidencesById("E4");
      getEvidencesById("E5");
      getEvidencesById("E6");
    }
    else if (allAnswers[0] === "3") {
      setResult("Απαιτούνται δικαιολογητικά για Διδακτορικές Σπουδές:");
      getEvidencesById("E5");
      getEvidencesById("E7");
    }
    getEvidencesById("E8");
  }

  function submitForm() {
    const resultWrapper = document.createElement("div");
    const titleText =
      currentLanguage === "greek"
        ? "Είστε επιλέξιμος/η για αίτηση!"
        : "You are eligible to apply!";
    resultWrapper.innerHTML = `<h1 class='answer'>${titleText}</h1>`;
    resultWrapper.setAttribute("id", "resultWrapper");
    $(".question-container").html(resultWrapper);

    const evidenceListElement = document.createElement("ol");
    evidenceListElement.setAttribute("id", "evidences");
    currentLanguage === "greek"
      ? $(".question-container").append(
        "<br /><br /><h5 class='answer'>Τα βασικά δικαιολογητικά που θα χρειαστείτε (ανάλογα με την προκήρυξη) είναι:</h5><br />"
      )
      : $(".question-container").append(
        "<br /><br /><h5 class='answer'>The basic documents you will need (depending on the specific call) are:</h5><br />"
      );

    $(".question-container").append(evidenceListElement);
    $("#faqContainer").load("faq.html");
    retrieveAnswers();
    hideFormBtns();
  }

  $("#nextQuestion").click(function () {
    if ($(".govgr-radios__input").is(":checked")) {
      var selectedRadioButtonIndex =
        $('input[name="question-option"]').index(
          $('input[name="question-option"]:checked')
        ) + 1;

      userAnswers[currentQuestion] = selectedRadioButtonIndex;
      sessionStorage.setItem(
        "answer_" + currentQuestion,
        selectedRadioButtonIndex
      );

      var nextQuestionId = -1;
      var skipToFinal = false;

      if (currentQuestion === 0) {
        if (selectedRadioButtonIndex === 1) {
          nextQuestionId = 1;
        } else if (selectedRadioButtonIndex === 2) {
          nextQuestionId = 4;
        } else if (selectedRadioButtonIndex === 3) {
          nextQuestionId = 4;
        }
      }
      else if (currentQuestion === 1) {
        if (selectedRadioButtonIndex === 2) {
          skipToFinal = true;
          currentLanguage === "greek" ? skipToEnd("Οι περισσότερες υποτροφίες αφορούν ήδη εγγεγραμμένους φοιτητές.") : skipToEnd("Most scholarships are for already enrolled students.");
        } else {
          nextQuestionId = 2;
        }
      }
      else if (currentQuestion === 2) {
        if (selectedRadioButtonIndex === 2) {
          skipToFinal = true;
          currentLanguage === "greek" ? skipToEnd("Οι υποτροφίες οικονομικής ενίσχυσης έχουν εισοδηματικά κριτήρια.") : skipToEnd("Financial aid scholarships have income criteria.");
        } else {
          nextQuestionId = 3;
        }
      }
      else if (currentQuestion === 3) {
        if (selectedRadioButtonIndex === 2) {
          skipToFinal = true;
          currentLanguage === "greek" ? skipToEnd("Οι ακαδημαϊκές υποτροφίες απαιτούν ελάχιστο μέσο όρο.") : skipToEnd("Academic scholarships require a minimum GPA.");
        } else {
          nextQuestionId = 6;
        }
      }
      else if (currentQuestion === 4) {
        if (selectedRadioButtonIndex === 2) {
          skipToFinal = true;
          currentLanguage === "greek" ? skipToEnd("Πρέπει να έχετε εξασφαλίσει θέση για να κάνετε αίτηση.") : skipToEnd("You must have secured an acceptance to apply.");
        } else {
          nextQuestionId = 5;
        }
      }
      else if (currentQuestion === 5) {
        if (selectedRadioButtonIndex === 2) {
          skipToFinal = true;
          currentLanguage === "greek" ? skipToEnd("Απαιτείται βαθμός πτυχίου 'Λίαν Καλώς' (6.5) και άνω.") : skipToEnd("A minimum Bachelor's degree grade of 'Very Good' (6.5) is required.");
        } else {
          nextQuestionId = 6;
        }
      }
      else if (currentQuestion === 6) {
        if (selectedRadioButtonIndex === 2) {
          skipToFinal = true;
          currentLanguage === "greek" ? skipToEnd("Δεν επιτρέπεται η λήψη δεύτερης υποτροφίας για τις ίδιες σπουδές.") : skipToEnd("Receiving a second scholarship for the same studies is not permitted.");
        } else {
          nextQuestionId = totalQuestions;
        }
      }

      if (skipToFinal) {
        currentQuestion = -1;
      }
      else if (nextQuestionId === totalQuestions || (nextQuestionId === -1 && currentQuestion + 1 === totalQuestions)) {
        submitForm();
      }
      else if (nextQuestionId !== -1) {
        currentQuestion = nextQuestionId;
        loadQuestion(currentQuestion, true);
      }
      else {
        currentQuestion++;
        loadQuestion(currentQuestion, true);
      }

      if (currentQuestion === 6 || (nextQuestionId !== -1 && nextQuestionId === 6)) {
        currentLanguage === "greek"
          ? $(this).text("Υποβολή")
          : $(this).text("Submit");
      } else {
        currentLanguage === "greek"
          ? $(this).text("Επόμενο")
          : $(this).text("Next");
      }

    } else {
      loadQuestion(currentQuestion, false);
    }
  });

  $("#backButton").click(function () {
    if (currentQuestion > 0) {
      var answer_q0 = sessionStorage.getItem("answer_0");

      if (currentQuestion === 6) {
        if (answer_q0 === "1") {
          currentQuestion = 3;
        } else {
          currentQuestion = 5;
        }
      }
      else if (currentQuestion === 4) {
        currentQuestion = 0;
      }
      else if (currentQuestion > 0) {
        currentQuestion--;
      }

      loadQuestion(currentQuestion, true);

      currentLanguage === "greek"
        ? $("#nextQuestion").text("Επόμενο")
        : $("#nextQuestion").text("Next");
    }
  });

  $("#languageBtn").click(function () {
    toggleLanguage();
    loadFaqs();
    if (currentQuestion >= 0 && currentQuestion < totalQuestions)
      loadQuestion(currentQuestion, true);
  });

  $("#questions-btns").hide();

  getQuestions().then(() => {
    getEvidences().then(() => {
      getFaq().then(() => {
        loadFaqs();
        $("#faqContainer").show();
        loadQuestion(currentQuestion, true);
      });
    });
  });
});