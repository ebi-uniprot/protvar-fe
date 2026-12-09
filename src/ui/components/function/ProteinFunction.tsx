import Evidences from "../common/Evidences";
import {Comment} from "../../../types/Comment";
import {Evidence} from "../../../types/Common";
import {ExpandableText} from "../common/ExpandableText";

interface ProteinFunctionTableProps {
  functionComments: Array<Comment>
}
function ProteinFunction(props: ProteinFunctionTableProps) {
  const hasComments = props.functionComments && props.functionComments.length > 0;

  return (
    <table>
      <thead>
      <tr>
        <th>General Protein Function (not specific to the variant) from UniProt</th>
      </tr>
      </thead>
      <tbody>
      {!hasComments ? (
        <tr>
          <td>No protein function information available</td>
        </tr>
      ) : (
        props.functionComments.map((comment, i) => {
          let functionText = ''
          let evidences: Evidence[] = []
          if ('text' in comment && Array.isArray(comment.text)) {
            functionText = comment.text[0].value;
            evidences = comment.text[0].evidences ?? [];
          }
          return (
            <tr key={i}>
              <td>
                <ExpandableText text={functionText} />
                <Evidences evidences={evidences}/>
              </td>
            </tr>
          )
        })
      )}
      </tbody>
    </table>
  );
}

export default ProteinFunction;