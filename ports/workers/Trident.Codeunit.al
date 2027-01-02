// Expose as a Business Central OData V4 unbound action only on a test tenant.
codeunit 50187 "Trident Pele Adapter"
{
    [ServiceEnabled]
    procedure Draw(source: Text): Text
    var
        Engine: Codeunit "Mermaid SVG";
        Svg: Text;
        Reason: Text;
    begin
        if Engine.TryRender(source, Svg, Reason) then
            exit(Svg);
        Error('%1', Reason);
    end;
}
