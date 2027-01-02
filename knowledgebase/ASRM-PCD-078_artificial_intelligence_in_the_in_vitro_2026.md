# Artificial intelligence in the in vitro fertilization laboratory: a committee opinion

**ASRM ID:** ASRM-PCD-078 | **Year:** 2026 | **Document type:** Practice Committee opinion  
**Citation:** Fertil Steril 2026;126:494–8  
**Source URL:** https://www.asrm.org/practice-guidance/practice-committee-documents/artificial-intelligence-in-the-in-vitro-fertilization-laboratory-a-committee-opinion/  
Source: full text of the asrm.org page, read 2027-01-02

## Summary

The Practice Committee identifies embryo grading and selection as major potential applications of artificial intelligence (AI) in the IVF laboratory. Automated evaluation can save embryologist time and may improve grading consistency. Predicting a developmental stage, ranking embryos and improving pregnancy outcomes are different tasks. Despite promising retrospective performance, the largest randomized comparison failed to establish noninferiority of deep learning to standard morphology for clinical pregnancy. ASRM urges caution and prospective evaluation of clinical outcomes, safety, efficiency, errors and cost before widespread adoption.

## Key Recommendations

- **Proceed with caution.** AI implementation in IVF laboratories is at an early stage. Evaluate risks and benefits through appropriately designed randomized controlled trials (RCTs) or alternative methods before clinical adoption. Interpret retrospective findings cautiously even with large cohorts.
- **Validate performance on new data.** Test the model in clinical practice, preferably in an RCT, so limitations become apparent under real conditions.
- **Evaluate selection against clinical outcomes.** AI could help identify the blastocyst most likely to implant. Randomized trials are critical to establish improvements in pregnancy outcome or time to live birth. The large trial comparing AI selection with standard morphology did not establish noninferiority for clinical pregnancy.
- **Evaluate other applications against their intended purpose.** Demonstrate improvements in procedure time, quality and safety while preserving clinical outcomes. Assess logistical savings in time and expense within each clinic.
- **Require further prospective studies before widespread adoption.** Include live birth, time, safety, reduction of errors and cost. Address model opacity, data ownership and regulation by the Food and Drug Administration or equivalent bodies. Guard against commercial pressure from vendors and clinics promoting unproven benefits.

## Clinical Pearls

- In the Illingworth trial, the clearest advantage was an **almost 10-fold reduction** in blastocyst evaluation time in the Embryoscope time-lapse incubator. The primary clinical comparison remained inconclusive for noninferiority.
- Clinical pregnancy occurred in **46.5%** with iDAScore versus **48.2%** with standard morphology. The opinion reports no harm observed in the comparison while explicitly stating that noninferiority was not demonstrated.
- Blastocyst stage classification gave the best predictions among the time-lapse applications discussed. Accuracy on this task does not establish a live birth benefit.
- Standard blastocyst morphology already performs well as a test of viability. Clinical and laboratory protocols and patient populations differ between sites, limiting the consistency of an algorithm applied outside its original dataset.
- Automation may still require considerable embryologist time to complete and check annotations. Deep learning on raw video can bypass manual annotation.
- AI prediction of ploidy is a potential future alternative for patients seeking preimplantation genetic testing for aneuploidy (PGT-A). The opinion describes this as a possibility under investigation.

## Detailed Content

### Developing AI models

Organize time-lapse imaging (TLI) data with the intended endpoint, such as blastocyst formation, euploidy, implantation or clinical pregnancy. Extract morphological and temporal features, select a machine learning model and train it on high-quality data to minimize error. Validation requires new data followed by testing in a clinical setting.

Manual embryo grades or developmental annotations can introduce subjective bias and inconsistency into the training labels. A dataset dominated by a particular outcome class may fail to reflect the distribution in practice. Both problems affect the reliability of predictions.

### Impact of AI on the role of embryologists in the “UCD laboratory” [VERIFY]

The page heading reads “IMPACT OF AI ON THE ROLE OF EMBRYOLOGISTS IN THE UCD LABORATORY”. The text discusses the IVF laboratory and leaves “UCD” unexplained.

Predicting stimulation response may assist medication dosing and timing and forecast retrieval volume for the following week. Larger clinics might distribute retrievals more evenly, reduce weekend workload and match staffing to demand. Potential savings depend on case volume and personnel.

Other applications include witnessing, embryo storage management, sperm selection and automation of intracytoplasmic sperm injection. Many require more rigorous testing to establish clinical impact.

### Embryo grading by AI

The Gardner, Veeck and Society for Assisted Reproductive Technology systems are widely used in the United States. Trained embryologists assign an expansion rating and assess inner cell mass and trophectoderm quality. The numerical expansion grade increases with expansion, whereas lower assigned quality scores or earlier letters indicate better cell morphology. Comparable systems facilitate interpretation of records across laboratories.

Embryologists vary in grading and ranking. Studies of agreement and experience with ASRM's EDGE tool illustrate the challenge. Automated grading may allow more flexible timing and consistent comparison of embryos and laboratories. The current demonstrated advantage is in workflow. Further validation is needed for selection and disposition.

### Static embryo images and AI

Static images permit evaluation in clinics without TLI. A single image supplies color, intensity and texture at a particular moment. Image quality, bias and the fineness of distinctions between ranking scores limit performance. The optimal developmental time for taking an image remains unresolved.

Loewke and colleagues studied ranking from blastocyst images. VerMilyea and Diakiw and colleagues investigated standardization of grading and assessment of embryo potential, with possible implications for time to pregnancy. The datasets were retrospective. Hall and colleagues examined oocyte images to predict blastocyst formation and ploidy using retrospective analyses and a prospective study. Objective estimates of oocyte competence could have implications for elective cryopreservation.

### Time lapse imaging and AI

Single embryo transfer increases the importance of selecting an embryo with high implantation potential. TLI captures multinucleation, fragmentation, direct and asymmetric divisions, timing of morphological changes and cell-cycle lengths. Investigators aim to improve implantation and euploid embryo identification and reduce miscarriage and multiple pregnancy. Randomized evaluations have largely failed to demonstrate an advantage over morphology.

#### Automated embryo grading

Manual annotation introduces variability between observers and within the same observer. Even automated annotations may need verification. A systematic review of convolutional neural networks and TLI included **22 retrospective studies** with **522,516 images of 222,998 embryos**. Outcomes included successful IVF, blastocyst stage classification and quality. Most studies reported accuracy **over 80%** and some models outperformed embryologists. The studies assessed different prediction tasks.

#### Prediction of embryo potential

The IVY model used unannotated time-lapse video to predict pregnancy with fetal heart activity, with an average area under the curve (AUC) of **0.93**. A hybrid model combined a video score with multicenter clinical features. These approaches illustrate the distinction between predicting an outcome from images and testing whether model-guided transfer improves outcomes.

Illingworth et al. trained and evaluated iDAScore version 1 using data from **18 IVF centers**, comprising **115,832 embryos**, including **14,644** transferred embryos with known outcomes. The randomized trial compared algorithmic selection with Gardner morphology and a predefined order of priority.

| Trial comparison | Result reported |
|---|---|
| Clinical pregnancy with iDAScore | 46.5% (248 of 533 patients) |
| Clinical pregnancy with standard morphology | 48.2% (257 of 533 patients) |
| Risk difference | –1.7% (95% CI from –7.7 to 4.3, P = .62) |

#### Prediction of embryo ploidy status

The largest study discussed reported predictive accuracy of **60%–75%**. A fully automated model predicted euploidy with an **AUC of 0.76**. These figures describe separate performance measures. The Committee discusses possible supplementation of traditional selection and the eventual possibility of an AI-based alternative to PGT-A.

### Validation of AI in the IVF laboratory–the need for RCTs

The Committee draws a parallel with IVF add-ons that entered routine use despite lacking evidence of improved live birth. Claims of clinical benefit require patient outcome studies. A laboratory evaluating a tool that saves time must also assess quality, safety and any compromise in clinical outcomes.

### Summary and conclusion

The large retrospective literature supports continued evaluation of AI as an adjunct. The outstanding questions include whether improvements extend to live birth and whether any gains in efficiency, safety or cost persist prospectively in practice.

## Key Definitions

| Term | Meaning in the opinion |
|---|---|
| TLI | Time-lapse imaging of embryo development, providing sequential images and timing of developmental events. |
| Morphokinetic data | Information on morphological change over time, including division timing and cell-cycle lengths. |
| ESA | Embryo selection algorithm using developmental information to score embryos or predict IVF outcomes. |
| CNN | Convolutional neural network, used for image or video analysis. |
| Subjective labeling | Assignment of categories according to individual judgment, such as manual grading or annotation. |
| Unbalanced dataset | Dataset in which one class of observations dominates. |
| Black box | An algorithm whose contents remain opaque, complicating interpretation of its performance across settings. |

## Seminal References

| Ref. | Source and contribution |
|---|---|
| 9 | ASRM Ethics Committee. Moving innovation to practice. |
| 16 | Illingworth et al. Randomized double-blind noninferiority trial of deep learning versus manual morphology. |
| 17, 18 | Bormann et al. and Zaninovic et al. Consistency of automated assessment and agreement in embryo ranking. |
| 20, 21, 22 | Loewke et al., VerMilyea et al. and Diakiw et al. Static image ranking, viability and blastocyst characteristics. |
| 24, 25, 26 | Ahlstrom et al., Bhide et al. (TILT) and Kieslinger et al. (SelecTIMO). Randomized tests of time-lapse selection and culture. |
| 29 | Berman et al. Systematic review of diagnostic accuracy with deep learning and TLI. |
| 31, 32 | Tran et al. and Duval et al. Video-based and hybrid prediction of fetal heart pregnancy. |
| 33 | Rajendran et al. Automated prediction of ploidy and blastocyst quality. |
| 34, 35 | ESHRE Add-ons working group and Afnan et al. Evidence for add-ons and interpretability of AI in embryo selection. |
